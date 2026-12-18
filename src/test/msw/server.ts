import { setupServer } from 'msw/node'
import { supabaseHandlers } from './supabase'

export const server = setupServer(...supabaseHandlers)
