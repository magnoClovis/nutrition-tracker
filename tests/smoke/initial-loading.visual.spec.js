const { test, expect } = require('@playwright/test');

test.describe('I1 branded initial loading', () => {
  const cases = [
    { theme: 'light', language: 'pt', reducedMotion: 'no-preference', copy: /Carregando|Entrando/ },
    { theme: 'dark', language: 'en', reducedMotion: 'no-preference', copy: /Loading|Signing in/ },
    { theme: 'light', language: 'es', reducedMotion: 'reduce', copy: /Cargando|Iniciando sesión/ },
  ];

  for (const scenario of cases) {
    test(`${scenario.theme} ${scenario.language} ${scenario.reducedMotion}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: scenario.reducedMotion });
      await page.addInitScript(({ theme, language }) => {
        localStorage.setItem('appThemeDefaultDarkV1', '1');
        localStorage.setItem('appDarkMode', String(theme === 'dark'));
        localStorage.setItem('appThemePolicyVersion', '2');
        localStorage.setItem('appThemePreference', theme);
        localStorage.setItem('appLang', language);

        // Keep the short-lived splash available for visual assertions. Release
        // the app's original hide function below to test its real removal timing.
        let hideInitialLoading;
        Object.defineProperty(window, 'hideInitialLoading', {
          configurable: true,
          get: () => () => {},
          set: (hide) => { hideInitialLoading = hide; },
        });
        window.releaseInitialLoadingForVisualTest = () => {
          if (typeof hideInitialLoading !== 'function') {
            throw new Error('The app did not install hideInitialLoading');
          }
          Object.defineProperty(window, 'hideInitialLoading', {
            configurable: true,
            writable: true,
            value: hideInitialLoading,
          });
          hideInitialLoading();
        };
      }, scenario);

      await page.goto('/index.html', { waitUntil: 'domcontentloaded' });
      const loading = page.locator('#loading');
      await expect(loading).toBeVisible();
      await expect(loading).toHaveAttribute('role', 'status');
      await expect(loading).toHaveAttribute('aria-live', 'polite');
      await expect(page.locator('.initial-loading-mark title')).toHaveText('Trofia');
      await expect(page.locator('#initial-loading-text')).toHaveText(scenario.copy);

      const visual = await page.evaluate(() => {
        const layer = document.querySelector('#loading');
        const mark = document.querySelector('.initial-loading-mark');
        return {
          theme: document.documentElement.dataset.theme,
          background: getComputedStyle(layer).backgroundImage,
          topLayer: layer.contains(document.elementFromPoint(innerWidth / 2, innerHeight / 2)),
          ink: getComputedStyle(mark.querySelector('path')).fill,
          pulse: getComputedStyle(mark).animationName,
          letters: mark.querySelector('.brand-letters').getCTM().e,
          dot: mark.querySelector('.brand-dot').getCTM().a,
          startedAt: window.initialLoadingStartedAt,
          minimum: window.INITIAL_LOADING_MIN_MS,
        };
      });

      const reduced = scenario.reducedMotion === 'reduce';
      expect(visual.theme).toBe(scenario.theme);
      expect(visual.background).toContain('linear-gradient');
      expect(visual.topLayer).toBe(true);
      expect(visual.ink).toBe(scenario.theme === 'dark' ? 'rgb(255, 249, 222)' : 'rgb(23, 75, 55)');
      expect(visual.minimum).toBe(900);
      expect(visual.pulse).toBe(reduced ? 'none' : 'brandBreath');
      expect(visual.letters < 0).toBe(!reduced);
      expect(visual.dot > 0).toBe(reduced);

      await page.evaluate(() => window.releaseInitialLoadingForVisualTest());
      if (!reduced) {
        await expect(loading).toHaveClass(/is-ready/);
        const motion = await loading.evaluate(layer => {
          const animations = layer.getAnimations({ subtree: true });
          const pose = ms => {
            animations.forEach(a => { a.pause(); a.currentTime = ms; });
            const letters = layer.querySelector('.brand-letters');
            const visible = [...letters.children].reverse().map(g => {
              const box = g.getBBox();
              return g.getCTM().e + (box.x + box.width) * g.getCTM().a >
                letters.parentNode.getCTM().e + 119 * letters.parentNode.getCTM().a;
            });
            return {
              count: visible.filter(Boolean).length,
              dot: layer.querySelector('.brand-dot').getCTM().a,
              opacity: Number(getComputedStyle(layer).opacity),
            };
          };
          const frames = [0, 390, 475, 545, 670, 1060, 1380, 2020].map(pose);
          animations.forEach(a => a.play());
          return frames;
        });
        expect(motion.slice(0, 6).map(f => f.count)).toEqual([0, 1, 2, 3, 4, 5]);
        expect(motion[5].dot).toBe(0);
        expect(motion[6].dot).toBeGreaterThan(0);
        expect(motion[7].opacity).toBeLessThan(1);
      }
      await expect(loading).toHaveCount(0, { timeout: 5000 });
      const removedAt = await page.evaluate(() => performance.now());
      expect(removedAt - visual.startedAt).toBeGreaterThanOrEqual(900);
    });
  }

  for (const theme of ['light', 'dark']) {
    test('Android inset changes before pulse • ' + theme, async ({ page, isMobile }) => {
      await page.addInitScript(theme => {
        localStorage.setItem('appThemePolicyVersion', '2');
        localStorage.setItem('appThemePreference', theme);
        window.brandFrames = [];
        let start;
        function sample(now) {
          const mark = document.querySelector('.initial-loading-mark');
          if (mark) {
            // At 1080/384 scale these changes move the centre by -96 and +69 px.
            if (start === undefined) start = now;
            const elapsed = now - start;
            mark.parentNode.style.bottom = elapsed < 35 ? '-19.2px' : elapsed < 70 ? '49px' : '';
            const box = mark.getBoundingClientRect();
            if (getComputedStyle(mark).visibility === 'visible') {
              window.brandFrames.push({ elapsed, dy: box.top + box.height / 2 - innerHeight / 2 });
            }
          }
          if (window.brandFrames.length < 5) requestAnimationFrame(sample);
        }
        requestAnimationFrame(sample);
      }, theme);
      await page.goto('/index.html', { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => window.brandFrames.length >= 3);
      const positions = await page.evaluate(() => window.brandFrames);
      if (isMobile) {
        expect(positions[0].elapsed).toBeGreaterThanOrEqual(70);
        expect(positions.every(p => Math.abs(p.dy) < .35)).toBe(true);
      } else {
        expect(positions[0].elapsed).toBe(0);
      }
    });
  }

  test('startup failure stays readable during the reveal', async ({ page }) => {
    await page.goto('/index.html', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => window.hideInitialLoading());
    const layer = page.locator('#loading');
    await expect(layer).toHaveClass(/is-ready/);
    await page.evaluate(() => window.showStartupError('Erro', 'Falha de teste', ''));
    await expect(layer).toContainText('Falha de teste');
    await expect(layer).not.toHaveClass(/is-ready/);
    await expect(layer).toHaveCSS('opacity', '1');
  });
});
