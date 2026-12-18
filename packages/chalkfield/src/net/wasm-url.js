// Browser-only: lets Vite emit automerge.wasm as a hashed asset with a relative URL (base './').
// Node (tests) never loads this file: importing '@automerge/automerge' there initialises the wasm.
export { default } from '@automerge/automerge/automerge.wasm?url';
