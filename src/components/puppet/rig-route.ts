export function isLocalPuppetRigTest(location: Pick<Location, 'hostname' | 'search'> = window.location) {
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  return local && new URLSearchParams(location.search).get('puppet') === 'rig-test';
}
