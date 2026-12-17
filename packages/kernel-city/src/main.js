// Router: ?lab opens the character lab (turnaround, poses, voices); ?set opens
// the set lab (setting design takes); anything else plays the film (film.js).
const q = new URLSearchParams(location.search)
if (q.has('lab')) import('./lab.js')
else if (q.has('set')) import('./setlab.js')
else import('./film.js')
