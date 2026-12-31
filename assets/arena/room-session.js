// Keep a lookup key in this history entry only. A reload always checks membership
// through the authenticated state endpoint, never a new join or quick match.
export function savedTable(game){
 const entry=history.state?.arenaTable;
 if(entry?.game===game&&/^[A-Z2-9]{8}$/.test(entry.code))return entry.code;
 return "";
}
export function rememberTable(table){
 try{
  const host=window!==parent&&document.documentElement.classList.contains("arena-embedded")?parent:window;
  const state={...host.history.state};
  if(table)state.arenaTable={game:table.game,code:table.code};
  else delete state.arenaTable;
  const url=new URL(host.location.href);
  for(const key of ["room","mode","popup"])url.searchParams.delete(key);
  host.history.replaceState(state,"",url);
 }catch{
  // History can be disabled in embedded browsers. The running match still works.
 }
}
