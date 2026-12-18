const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const Resource = require('../src/models/Resource');

let mongod;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});

afterEach(async () => {
  await Resource.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

const valid = { name: 'web-server-1', service: 'EC2', region: 'ap-south-1', monthlyCost: 25 };
const create = (overrides = {}) => request(app).post('/api/resources').send({ ...valid, ...overrides });

describe('health & routing', () => {
  test('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });

  test('unknown route returns 404', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
  });

  test('malformed JSON returns 400', async () => {
    const res = await request(app).post('/api/resources').set('Content-Type', 'application/json').send('{bad json');
    expect(res.status).toBe(400);
  });
});

describe('create', () => {
  test('creates a resource with default status', async () => {
    const res = await create();
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('running');
    expect(await Resource.countDocuments()).toBe(1);
  });

  test('rejects negative cost', async () => {
    const res = await create({ monthlyCost: -5 });
    expect(res.status).toBe(400);
    expect(res.body.errors).toContain('Monthly cost cannot be negative');
  });

  test('rejects invalid service', async () => {
    const res = await create({ service: 'Nope' });
    expect(res.status).toBe(400);
  });

  test('rejects missing name', async () => {
    const res = await create({ name: '' });
    expect(res.status).toBe(400);
  });

  test('ignores unknown fields', async () => {
    const res = await create({ isAdmin: true });
    expect(res.status).toBe(201);
    expect(res.body.isAdmin).toBeUndefined();
  });
});

describe('list & filter', () => {
  test('filters by service and searches by name', async () => {
    await create({ name: 'api-box', service: 'EC2' });
    await create({ name: 'logs-bucket', service: 'S3' });

    const byService = await request(app).get('/api/resources?service=S3');
    expect(byService.body).toHaveLength(1);
    expect(byService.body[0].name).toBe('logs-bucket');

    const bySearch = await request(app).get('/api/resources?q=API');
    expect(bySearch.body).toHaveLength(1);
  });

  test('search treats special characters literally', async () => {
    await create({ name: 'a.b' });
    const res = await request(app).get('/api/resources?q=' + encodeURIComponent('.*'));
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(0);
  });
});

describe('update & delete', () => {
  test('updates a resource', async () => {
    const { body } = await create();
    const res = await request(app).put(`/api/resources/${body._id}`).send({ status: 'stopped' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('stopped');
  });

  test('validates on update', async () => {
    const { body } = await create();
    const res = await request(app).put(`/api/resources/${body._id}`).send({ monthlyCost: -1 });
    expect(res.status).toBe(400);
  });

  test('invalid id returns 400', async () => {
    const res = await request(app).delete('/api/resources/not-an-id');
    expect(res.status).toBe(400);
  });

  test('unknown id returns 404', async () => {
    const res = await request(app).delete('/api/resources/64b7f0c2a1b2c3d4e5f60718');
    expect(res.status).toBe(404);
  });

  test('deletes a resource', async () => {
    const { body } = await create();
    const del = await request(app).delete(`/api/resources/${body._id}`);
    expect(del.status).toBe(204);
    expect(await Resource.countDocuments()).toBe(0);
  });
});

describe('summary', () => {
  test('totals per service and excludes terminated', async () => {
    await create({ service: 'EC2', monthlyCost: 10 });
    await create({ name: 'second', service: 'EC2', monthlyCost: 15 });
    await create({ name: 'bucket', service: 'S3', monthlyCost: 5 });
    await create({ name: 'old', service: 'RDS', monthlyCost: 999, status: 'terminated' });

    const res = await request(app).get('/api/resources/summary');
    expect(res.status).toBe(200);
    expect(res.body.grandTotal).toBe(30);
    const ec2 = res.body.byService.find((s) => s._id === 'EC2');
    expect(ec2.total).toBe(25);
    expect(res.body.byService.find((s) => s._id === 'RDS')).toBeUndefined();
  });
});
