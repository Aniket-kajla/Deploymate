process.env.NODE_ENV = process.env.NODE_ENV || 'production';
process.env.SERVE_FRONTEND = process.env.SERVE_FRONTEND || 'true';

await import('../server/index.js');
