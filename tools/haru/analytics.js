'use strict';

function analyticsSnippet(environment = process.env.VERCEL_ENV) {
  return environment === 'production'
    ? '<script defer src="/_vercel/insights/script.js"></script>'
    : '';
}

module.exports = { analyticsSnippet };
