'use strict';

// Missing capabilities can justify a legacy skip, never a green Vite run.
function requireModular(info, available) {
  const runtime = info?.config?.metadata?.trofiaRuntime;
  if (!['legacy','vite'].includes(runtime) || typeof available !== 'boolean')
    throw Error('Expected explicit Trofia smoke runtime and capability');
  if (runtime === 'vite' && !available) throw Error('Missing required Vite capability');
  return available;
}

module.exports = {requireModular};
