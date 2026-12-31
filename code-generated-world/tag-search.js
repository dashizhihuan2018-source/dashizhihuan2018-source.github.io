// Copyright © 2026 Nankong. 保留所有权利
// 同一份编号索引供主图鉴和各专题图鉴使用。
const normalize = value => String(value).normalize('NFKC').trim().toUpperCase();

export async function loadTags() {
  const response = await fetch(new URL('./data/tags.json?v=hd6a', import.meta.url));
  if (!response.ok) throw new Error('标签索引 HTTP ' + response.status);
  const data = await response.json();
  if (data.version !== 1) throw new Error('标签格式不匹配');
  return (catalog, aliases) => createSearch(data, catalog, aliases);
}

export function createSearch({words, paths, byId}, catalog, aliases) {
  const keys = words.map(normalize);
  const pathsByName = new Set(paths.flat().map(i => keys[i]));
  // 某些短词会误中植物名、场景名或附件名称，优先使用物件标签。
  const objectNames = new Set('猫 狗 犬 地铁 苹果 花瓶 轮胎 自行车 家具 住宅'.split(' '));
  const ids = new Set(catalog.map(r => r[0]));
  const postings = new Map();
  const records = new Map();
  function index(key, id) {
    if (!postings.has(key)) postings.set(key, new Set());
    postings.get(key).add(id);
  }
  for (const row of catalog) {
    const [id, name, , source] = row;
    if (!Object.hasOwn(byId, id)) continue;
    const [path, ...extra] = byId[id];
    const pathKeys = paths[path].map(i => keys[i]);
    const labels = extra.map(i => keys[i]);
    for (const key of pathKeys) index(key, id);
    for (const key of labels) {
      // 同名的主分类优先。例如“轨道交通”不因别的素材提到地铁而扩张。
      if (!pathsByName.has(key)) index(key, id);
    }
    const fullName = normalize(name);
    const text = [fullName, id, ...labels];
    if (source === 'nvidia') {
      // 保留供应方完整分类和原始文件名，不把组合分类拆成单件物品标签。
      for (const key of [row[5], row[6]]) if (!pathsByName.has(normalize(key))) index(normalize(key), id);
      text.push(normalize(row[9]), normalize(row[11]),
        normalize(row[9].replace(/([a-z])([A-Z])/g, '$1 $2').replaceAll('_', ' ')));
    }
    records.set(id, {name: fullName, text: text.join('\n')});
  }
  function match(token) {
    const strict = token.startsWith('#');
    let key = token.slice(strict ? 1 : 0).replace(/^"|"$/g, '');
    if (Object.hasOwn(aliases, key)) key = aliases[key];
    if (ids.has(key) || /^[A-Z]{2}\d{4}$/.test(key)) return row => row[0] === key;
    const exact = postings.get(key);
    if (strict || pathsByName.has(key) || objectNames.has(key) || (key.endsWith('科') && exact)) return row => exact?.has(row[0]);
    return row => exact?.has(row[0]) || (records.get(row[0])?.text ?? row.search).includes(key);
  }
  function find(rows, query) {
    const q = normalize(query);
    const tokens = q.match(/#?"[^"]+"|[^\s,、;]+/g) || [];
    const tests = tokens.flatMap(token => {
      // 中文颜色可以紧接物件名，也可用空格分开。
      const color = token.match(/^([红蓝绿黄橙灰白黑棕紫粉银金]色)([\u3400-\u9fff]{2,})$/u);
      return color && !postings.has(token) ? [match(color[1]), match(color[2])] : [match(token)];
    });
    const found = rows.filter(row => tests.every(test => test(row)));
    if (found.length < 2 || tokens.length !== 1 || q.startsWith('#')) return found;
    // 同名结果优先，其余保留站内推荐顺序，编号排序仍由原页面处理。
    const first = [], rest = [];
    for (const row of found) (records.get(row[0])?.name === q ? first : rest).push(row);
    return first.concat(rest);
  };
  find.tree=catalogue({words,paths,byId},catalog);
  return find;
}

// Copyright © 2026 Nankong. 保留所有权利
// 标签的完整路径是清单与检索的共同来源。统计仅使用当前站点的编号。
function catalogue(data, rows) {
  const root = {label:'全部素材', count:0, children:new Map()}, lookup=new Map(), paths=new Map();
  for(const [id] of rows) {
    const record=data.byId[id];
    if(!record)continue;
    let parent=root;root.count++;
    const path=data.paths[record[0]].map(index=>data.words[index]);
    paths.set(id,path);
    for (const label of path) {
      if(!parent.children.has(label)) {
        const child={label,parent,count:0,children:new Map()};
        parent.children.set(label,child);lookup.set(label,child);
      }
      parent=parent.children.get(label);parent.count++;
    }
  }
  return {root,lookup,paths,labels(id){
    return data.byId[id]?.slice(1).map(i=>data.words[i])??[];
  }};
}
