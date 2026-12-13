import { saveData } from "./onload.js";
import { state } from "./state.js";
import { Howl } from "howler";

export function Edittext(el) {
  if (el.dataset.editing) return;
  try { new Howl({ src: ["/sfx/click_province_01.wav"], volume: 1 }).play(); } catch (e) {}
  
  el.dataset.editing = "true";
  const originalHTML = el.innerHTML;
  const editable = el.cloneNode(true);
  editable.textContent = el.innerHTML.replace(/<br\s*\/?>/gi, "\n");
  editable.setAttribute("contenteditable", true);
  el.style.display = "none";
  el.parentNode.insertBefore(editable, el);
  editable.focus();

  editable.addEventListener("input", () => {
    if (editable.textContent.trim()) {
      el.innerHTML = editable.innerHTML.replace(/<div><br><\/div>/g, "<br/>").replace(/\n/g, "<br/>").replace(/&nbsp;/g, "<br/>").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
    }
  });

  editable.addEventListener("blur", () => {
    if (!editable.innerHTML.trim()) {
      el.innerHTML = editable.innerHTML = originalHTML;
    }
    el.style.display = "";
    delete el.dataset.editing;
    editable.remove();

    // ✅ 核心修复：把最新改动的 DOM 文字同步回 state 数据
    syncDOMToState(el.id, el.innerHTML);
    saveData();
  });
}

// 映射表：把 DOM 的 ID 映射到 state 里的具体字段
function syncDOMToState(id, text) {
  if (!id) return;
  
  if (id === "country") state.textLinesTop[0] = text;
  else if (id === "factiontext") state.textLinesTop[1] = text;
  else if (id === "leader") state.textLinesTop[2] = text;
  
  else if (id === "party") state.textLines[0] = text;
  else if (id === "ideologytext") state.textLines[1] = text;
  else if (id === "election") state.textLines[2] = text;
  else if (id === "focustext") state.focusText = text;
  
  else if (id === "eventtitle") state.eventTitle = text;
  else if (id === "eventbody") state.eventBody = text;
  else if (id === "eventbutton") state.eventButtonText = text;

  else if (id === "newstitle") state.newsTitle = text;
  else if (id === "newsbody") state.newsBody = text;
  else if (id === "newsbutton") state.newsButtonText = text;

  else if (id === "supertitle") state.superTitle = text;
  else if (id === "supermotto") state.superMotto = text;
  else if (id === "superbutton") state.superButtonText = text;
}


// ============================================================
//  获取所有数据保存到预设
// ============================================================
export function GetData() {
  const data = {
    // 基础数据
    pieChartData: state.chartData || null,
    windows: state.windows || null,
    spiritPictures: state.spiritPictures || null,

    // 文本数据
    textLinesTop: state.textLinesTop || null,
    textLines: state.textLines || null,
    focusText: state.focusText || null,
    leaderName: state.leaderName || null,
    leaderNickname: state.leaderNickname || null,
    altLeaderTitle: state.altLeaderTitle || null,
    altLeaderName: state.altLeaderName || null,
    descBodyText: state.descBodyText || null,
    superTitle: state.superTitle || null,
    superMotto: state.superMotto || null,
    superButtonText: state.superButtonText || null,
    eventTitle: state.eventTitle || null,
    eventBody: state.eventBody || null,
    eventButtonText: state.eventButtonText || null,
    newsTitle: state.newsTitle || null,
    newsBody: state.newsBody || null,
    newsButtonText: state.newsButtonText || null,

    // 图片数据
    flagImageSrc: state.flagImageSrc || null,
    flagImageSrcCropped: state.flagImageSrcCropped || null,
    flagCrop: state.flagCrop || null,
    pieChartCenterImage: state.pieChartCenterImage || null,
    altLeaderImageSrc: state.altLeaderImageSrc || null,

    // DOM 抓取
    textElements: [],
    imageElements: [],
  };

  // 抓取 DOM
  document.querySelectorAll(":root .text").forEach((element) => {
    if (element && element.id) {
      data.textElements.push({ id: element.id, text: element.innerHTML });
    }
  });
  document.querySelectorAll(":root .pic").forEach((element) => {
    if (element && element.id) {
      data.imageElements.push({ id: element.id, src: element.src, scale: element.style.scale });
    }
  });

  // 整体脱壳，消灭所有 Proxy
  return JSON.parse(JSON.stringify(data));
}


// ============================================================
//  从预设读取数据恢复状态
// ============================================================
export function SetData(data) {
  if (!data) return;

  // 恢复响应式数据
  if (data.textLinesTop) state.textLinesTop = data.textLinesTop;
  if (data.textLines) state.textLines = data.textLines;
  if (data.focusText) state.focusText = data.focusText;
  if (data.leaderName) state.leaderName = data.leaderName;
  if (data.leaderNickname) state.leaderNickname = data.leaderNickname;
  if (data.altLeaderTitle) state.altLeaderTitle = data.altLeaderTitle;
  if (data.altLeaderName) state.altLeaderName = data.altLeaderName;
  if (data.descBodyText) state.descBodyText = data.descBodyText;
  if (data.superTitle) state.superTitle = data.superTitle;
  if (data.superMotto) state.superMotto = data.superMotto;
  if (data.superButtonText) state.superButtonText = data.superButtonText;
  if (data.eventTitle) state.eventTitle = data.eventTitle;
  if (data.eventBody) state.eventBody = data.eventBody;
  if (data.eventButtonText) state.eventButtonText = data.eventButtonText;
  if (data.newsTitle) state.newsTitle = data.newsTitle;
  if (data.newsBody) state.newsBody = data.newsBody;
  if (data.newsButtonText) state.newsButtonText = data.newsButtonText;

  // 图片数据
  if (data.flagImageSrc) state.flagImageSrc = data.flagImageSrc;
  if (data.flagImageSrcCropped) state.flagImageSrcCropped = data.flagImageSrcCropped;
  if (data.flagCrop) state.flagCrop = data.flagCrop;
  if (data.pieChartCenterImage !== undefined) state.pieChartCenterImage = data.pieChartCenterImage;
  if (data.altLeaderImageSrc) state.altLeaderImageSrc = data.altLeaderImageSrc;

  if (data.spiritPictures) state.spiritPictures = data.spiritPictures;
  if (data.pieChartData) state.chartData = data.pieChartData;
  
  if (data.windows) {
    const validKeys = ["main", "description", "news", "superevent", "event", "flag", "altLeader"];
    for (const key of validKeys) {
      if (state.windows[key] && data.windows[key]) {
        Object.assign(state.windows[key], data.windows[key]);
      }
    }
  }

  // ✅ 核心优化：只用 DOM 恢复非响应式的图片，文本已经被响应式接管了，不需要强行覆盖 DOM
  setTimeout(() => {
    if (data.imageElements) {
      data.imageElements.forEach((item) => {
        const element = document.getElementById(item.id);
        if (element) {
          element.src = item.src;
          if (item.scale) element.style.scale = item.scale;
        }
      });
    }
  }, 50);
}