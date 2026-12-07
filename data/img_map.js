// ============================================
// 筛选器图标 / 远程图片映射
// --------------------------------------------
// ① 团队、属性：本地已内置图标，直接用相对路径
// ② 角色：默认用 icon/Tuant/Information/chr_ts_<N>.png 圆形头像
// ③ 想换成网络图片：编辑 data/img_links.txt（或 .json），填 键 -> URL
//    例如  char:星乃一歌 = https://example.com/ichika.png
//    键名见下方 KEYS 说明；填了就会覆盖本地默认图，删掉即恢复
// ============================================

window.PJSK_IMAGES = {
  // —— 团队 ——
  group: {
    'Leo/need': 'icon/Tuant/ln.webp',
    'MORE MORE JUMP!': 'icon/Tuant/mmj.webp',
    'Vivid BAD SQUAD': 'icon/Tuant/vbs.webp',
    'Wonderlands×Showtime': 'icon/Tuant/wxs.webp',
    '25时，在Nightcord见': 'icon/Tuant/n25.webp',
    'Virtual Singers': 'icon/Tuant/vs.webp',
  },

  // —— 角色（官方 3D 立绘头像，编号 1-26） ——
  character: {
    '星乃一歌': 'icon/Tuant/Information/chr_ts_1.png',
    '天马咲希': 'icon/Tuant/Information/chr_ts_2.png',
    '望月穗波': 'icon/Tuant/Information/chr_ts_3.png',
    '日野森志步': 'icon/Tuant/Information/chr_ts_4.png',
    '花里实乃理': 'icon/Tuant/Information/chr_ts_5.png',
    '桐谷遥': 'icon/Tuant/Information/chr_ts_6.png',
    '桃井爱莉': 'icon/Tuant/Information/chr_ts_7.png',
    '日野森雫': 'icon/Tuant/Information/chr_ts_8.png',
    '小豆泽心羽': 'icon/Tuant/Information/chr_ts_9.png',
    '白石杏': 'icon/Tuant/Information/chr_ts_10.png',
    '东云彰人': 'icon/Tuant/Information/chr_ts_11.png',
    '青柳冬弥': 'icon/Tuant/Information/chr_ts_12.png',
    '天马司': 'icon/Tuant/Information/chr_ts_13.png',
    '凤笑梦': 'icon/Tuant/Information/chr_ts_14.png',
    '草薙宁宁': 'icon/Tuant/Information/chr_ts_15.png',
    '神代类': 'icon/Tuant/Information/chr_ts_16.png',
    '宵崎奏': 'icon/Tuant/Information/chr_ts_24.png',
    '朝比奈真冬': 'icon/Tuant/Information/chr_ts_18.png',
    '东云绘名': 'icon/Tuant/Information/chr_ts_19.png',
    '晓山瑞希': 'icon/Tuant/Information/chr_ts_20.png',
    '初音未来': 'icon/Tuant/Information/chr_ts_21.png',
    '镜音铃': 'icon/Tuant/Information/chr_ts_22.png',
    '镜音连': 'icon/Tuant/Information/chr_ts_23.png',
    '巡音流歌': 'icon/Tuant/Information/chr_ts_17.png',
    'MEIKO': 'icon/Tuant/Information/chr_ts_25.png',
    'KAITO': 'icon/Tuant/Information/chr_ts_26.png',
  },

  // —— 属性 ——
  attr: {
    'cool': 'icon/Tuant/Attributes/cool.webp',
    'cute': 'icon/Tuant/Attributes/cute.webp',
    'happy': 'icon/Tuant/Attributes/happy.webp',
    'mysterious': 'icon/Tuant/Attributes/mysterious.webp',
    'pure': 'icon/Tuant/Attributes/pure.webp',
  },

  // —— 远程图片文件（相对本页） ——
  // 改这里可以指向自己的 CDN / 图床；留空或文件不存在都回退到上面的本地图
  remote: 'data/img_links.txt',

  /** 取某角色/团队/属性的图片地址 */
  get: function (kind, key) {
    if (!key) return '';
    var remote = (window.PJSK_IMAGES_OVERRIDE || {})[kind];
    if (remote && remote[key]) return remote[key];
    return (this[kind] && this[kind][key]) || '';
  },
};
