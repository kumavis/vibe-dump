// Variant: the first prototype. See ../shell.js.
import { makeShell } from '../shell.js'

export const meta = {
  id: 'trench',
  order: 0,
  name: 'Trench Noir',
  pitch: 'Mustard trench coat, collar up, navy fedora whose badge is her prompt ($, or # under sudo); square specs with a cursor in one lens; the .bash_history notebook.',
}
export const make = (opts = {}) => makeShell(opts)
