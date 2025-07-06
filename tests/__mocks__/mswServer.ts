import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'

export const handlers = [
]

export const server = setupServer(...handlers)

export { setupServer }
