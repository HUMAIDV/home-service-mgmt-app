import request from 'supertest';
import app from '../app.js';

describe('Application API', () => {

    describe('GET /', () => {

        it('should return a welcome message', async () => {
            const response = await request(app).get('/api');

            expect(response.status).toBe(200);

            expect(response.text).toBe('Welcome...');
        });

    });
    
});