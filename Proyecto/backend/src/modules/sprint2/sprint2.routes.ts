import type { FastifyInstance } from 'fastify';
import { joseSprint2 } from '../checkout/jose.integration.js';
import { reneSprint2 } from '../client-market/rene.integration.js';
import { carlosSprint2 } from '../moderation/carlos.integration.js';
export async function sprint2Routes(app:FastifyInstance){
 await app.register(joseSprint2);await app.register(reneSprint2);await app.register(carlosSprint2);
}
