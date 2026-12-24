// A very small router: match "METHOD /path/:param" and call the handler with the params.

function createRouter() {
  const routes = [];

  function add(method, pattern, handler) {
    const names = [];
    const regex = new RegExp(
      `^${pattern.replace(/:(\w+)/g, (_, name) => {
        names.push(name);
        return '([^/]+)';
      })}$`,
    );
    routes.push({ method, regex, names, handler });
  }

  // Returns { handler, params }, { allowed } when the path exists for other methods, or null.
  function match(method, pathname) {
    const allowed = [];
    for (const route of routes) {
      const found = pathname.match(route.regex);
      if (!found) continue;
      if (route.method !== method) {
        allowed.push(route.method);
        continue;
      }
      const params = {};
      route.names.forEach((name, i) => {
        params[name] = decodeURIComponent(found[i + 1]);
      });
      return { handler: route.handler, params };
    }
    return allowed.length ? { allowed } : null;
  }

  return {
    get: (p, h) => add('GET', p, h),
    post: (p, h) => add('POST', p, h),
    put: (p, h) => add('PUT', p, h),
    delete: (p, h) => add('DELETE', p, h),
    match,
  };
}

module.exports = { createRouter };
