// SIX DROWNED BELLS engine - persistence. One autosave slot + settings. Every call is safe if storage is unavailable.
const KEY = 'emberwake.save.v1', SKEY = 'emberwake.settings.v1';
let memory = {};   // fallback when localStorage throws (private mode, blocked storage)

function get(k) { try { const v = localStorage.getItem(k); return v == null ? (memory[k] || null) : v; } catch (e) { return memory[k] || null; } }
function set(k, v) { memory[k] = v; try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
function del(k) { delete memory[k]; try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }

export const save = {
  has() { return !!get(KEY); },
  load() { try { const s = get(KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } },
  write(obj) { try { return set(KEY, JSON.stringify(obj)); } catch (e) { return false; } },
  clear() { del(KEY); },
  loadSettings() { try { const s = get(SKEY); return s ? JSON.parse(s) : {}; } catch (e) { return {}; } },
  writeSettings(o) { try { set(SKEY, JSON.stringify(o)); } catch (e) { /* ignore */ } },
};
