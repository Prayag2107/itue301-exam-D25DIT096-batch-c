import NodeCache from "node-cache";

export const HUBS_CACHE_KEY = "hubs:all";

const hubCache = new NodeCache({
  stdTTL: 60,
  checkperiod: 0,
  useClones: true,
});

export default hubCache;
