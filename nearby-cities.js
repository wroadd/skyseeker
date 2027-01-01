// Optional wayfinding labels. Never move the selected point or fetch its coordinates.
const nearCities=(()=>{
  'use strict';
  const {distance,fold,validPoint}=typeof module!=='undefined' && module.exports
    ? require('./place-sources.js') : placeSources;
  const indexes=new WeakMap();
  function byCountry(rows) {
    if(indexes.has(rows)) return indexes.get(rows);
    const groups=new Map();
    for(const row of rows){
      if(!Array.isArray(row) || !Number.isSafeInteger(row[7]) || row[7]<20000 ||
         !validPoint(row[2],row[3]) || typeof row[0]!=='string' || !row[0].trim()) continue;
      if(!groups.has(row[1])) groups.set(row[1],[]);
      groups.get(row[1]).push(row);
    }
    indexes.set(rows,groups);
    return groups;
  }

  function find(place,rows) {
    if(!Array.isArray(rows) || !validPoint(place?.lat,place?.lon) ||
       typeof place.name!=='string' || !place.name.trim() ||
       typeof place.country_code!=='string') return null;
    const cities=byCountry(rows).get(place.country_code.toUpperCase());
    if(!cities) return null;
    const key=fold(place.name);
    let population=Number.isSafeInteger(place.population) ? place.population : 0;
    const nearby=[];
    for(const row of cities){
      const [name,,lat,lon]=row;
      if(Math.abs(place.lat-lat)>0.46) continue; // More than 50 km by latitude alone.
      const km=distance(place.lat,place.lon,lat,lon);
      if(km>50) continue;
      const sameName=fold(name)===key;
      // Online centres may differ slightly or use another language. Account
      // for the original city even when its provider omitted population.
      if(km<1 || (sameName && km<=3)) population=Math.max(population,row[7]);
      if(!sameName && km>=1) nearby.push({name,km,population:row[7]});
    }
    let closest=null;
    for(const city of nearby){
      if(city.population>population && (!closest || city.km<closest.km)){
        closest={name:city.name,km:city.km};
      }
    }
    return closest;
  }
  return {find};
})();
if(typeof module!=='undefined' && module.exports) module.exports=nearCities;
