/** Router state for the login page: where to return to, and why signing in is needed. */
export function buildLoginState(location, reason) {
  return { from: `${location.pathname}${location.search || ''}`, reason };
}

export function getLoginDestination(state) {
  return typeof state?.from === 'string' ? state.from : '/';
}
