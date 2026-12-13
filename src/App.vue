<script setup>
import { ref, onMounted, onBeforeUnmount, provide, nextTick, watch } from "vue";
import DraggableResizableVue from "vue-draggable-resizable";
import MainWindow from "./components/HtmlBase/mainwindow.vue";
import Description from "./components/HtmlBase/description.vue";
import News from "./components/HtmlBase/news.vue";
import Superevent from "./components/HtmlBase/superevent.vue";
import Event from "./components/HtmlBase/event.vue";
import Generic from "./components/Controller/Generic.vue";
import PicManager from "@/components/Controller/PicManager.vue";
import { initApp } from "./utils/onload.js";
import { mousePosition } from "./composables/useMousePosition.js";
import { state } from "@/utils/state.js";
import { Howl } from "howler";
import { usePresetDB } from "@/composables/usePresetDB";
const { clearAutoSave } = usePresetDB();

import Flag from "./components/HtmlBase/Flag.vue";
import AltLeader from "./components/HtmlBase/AltLeader.vue";

// ============================================================
//  ✅ 智能移动旗帜框逻辑 (重新加回)
// ============================================================
const initialPositions = {
  main: { x: 0, y: 0 }, description: { x: 10, y: 250 }, news: { x: -37, y: 189 },
  superevent: { x: 300, y: 240 }, event: { x: 150, y: 10 }, altLeader: { x: 540, y: 0 },
};
const flagOriginalX = 740;
let hasMovedAnyComponent = false;

watch(
  () => [
    state.windows.main.x, state.windows.main.y, state.windows.description.x, state.windows.description.y,
    state.windows.news.x, state.windows.news.y, state.windows.superevent.x, state.windows.superevent.y,
    state.windows.event.x, state.windows.event.y, state.windows.altLeader.x, state.windows.altLeader.y,
  ],
  (newVals) => {
    const keys = ["main", "description", "news", "superevent", "event", "altLeader"];
    keys.forEach((key, index) => {
      if (newVals[index * 2] !== initialPositions[key].x || newVals[index * 2 + 1] !== initialPositions[key].y) {
        hasMovedAnyComponent = true;
      }
    });
  },
  { deep: true }
);

watch(
  () => state.windows.altLeader.visible,
  (isVisible) => {
    if (!hasMovedAnyComponent && !isVisible) state.windows.flag.x = flagOriginalX - 120;
    else if (!hasMovedAnyComponent && isVisible) state.windows.flag.x = flagOriginalX;
  }
);

// ============================================================
//  ✅ 智能侧边栏呼出逻辑 & 放大检测
// ============================================================
const sidebarVisible = ref(false);
const isZoomed = ref(false);

const checkZoom = () => {
  if (window.visualViewport) {
    isZoomed.value = window.visualViewport.scale > 1.05;
    if (isZoomed.value && sidebarVisible.value) {
      sidebarVisible.value = false;
    }
  }
};

const openSidebarTo = async (sectionId) => {
  if (isZoomed.value) return;
  sidebarVisible.value = true;
  await nextTick();
  setTimeout(() => {
    const el = document.getElementById(`side-${sectionId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const input = el.querySelector('input, textarea');
      if (input) input.focus();
    }
  }, 300);
};

const closeSidebar = () => {
  sidebarVisible.value = false;
};

provide('openSidebarTo', openSidebarTo);

// ============================================================
//  ✅ 新增公告弹窗逻辑
// ============================================================
const showAnnouncement = ref(false);
const dontShowAgain = ref(false);

const closeAnnouncement = () => {
  if (dontShowAgain.value) {
    localStorage.setItem('saa_notice_v2', 'true');
  }
  showAnnouncement.value = false;
};

// ============================================================
//  ✅ 全局图片点击与更新处理
// ============================================================
const handleGlobalPicClick = (event) => {
  const distance = Math.sqrt(
    Math.pow(mousePosition.up.x - mousePosition.down.x, 2) +
    Math.pow(mousePosition.up.y - mousePosition.down.y, 2)
  );
  if (distance > 5) return;

  let target = event.target;
  while (target && target !== document) {
    if (target.dataset && target.dataset.modifiable === "true") break;
    target = target.parentElement;
  }

  if (!target || target === document) return;

  state.picManagerType = target.dataset.type;
  state.picManagerTargetId = target.dataset.targetId;
  state.picManagerResizable = target.dataset.resizable === "true";
  state.picManagerVisible = true;
};

const updatePicture = ({ id, url, scale }) => {
  const element = document.getElementById(id);
  if (element) {
    if (url) element.src = url;
    if (scale !== undefined) element.style.scale = scale;
  }
  if (id === "flagpic" && url) state.flagImageSrc = url;
  if (id === "altleaderpic" && url) state.altLeaderImageSrc = url;
  if (id === "piechartcenter" && url) state.pieChartCenterImage = url;
};

const openPieCenterPicker = () => {
  state.picManagerType = "piechartcenter";
  state.picManagerTargetId = "piechartcenter";
  state.picManagerResizable = true;
  state.picManagerVisible = true;
};

// ============================================================
//  ✅ 其他初始化与监听
// ============================================================
onMounted(() => {
  if (!localStorage.getItem('saa_notice_v2')) {
    showAnnouncement.value = true;
  }

  document.addEventListener("mousedown", (e) => { mousePosition.down.x = e.clientX; mousePosition.down.y = e.clientY; });
  document.addEventListener("mouseup", (e) => { mousePosition.up.x = e.clientX; mousePosition.up.y = e.clientY; });
  document.addEventListener("click", handleGlobalPicClick);

  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', checkZoom);
  }

  try { initApp(); } catch (error) { localStorage.clear(); clearAutoSave(); location.reload(); }
});

onBeforeUnmount(() => {
  if (window.visualViewport) {
    window.visualViewport.removeEventListener('resize', checkZoom);
  }
});

const settingsVisible = ref(false);
const draggable = ref(false);
let maxZIndex = ref(1);
function bringToFront(windowName) { maxZIndex.value++; state.windows[windowName].zIndex = maxZIndex.value; }
function openSettings() { settingsVisible.value = true; }
const handleClose = () => { new Howl({ src: ["/sfx/click_window_close.wav"], volume: 1 }).play(); };
const handleShow = () => { new Howl({ src: ["/sfx/click_window_open.wav"], volume: 1 }).play(); };
</script>

<template>
  <div id="app-container" @click.self="openSettings" @touchstart.self="openSettings" style="width: 100vw; height: 100vh;">
    
    <Transition name="window-fade">
      <DraggableResizableVue v-if="state.windows.main.visible" v-model:active="state.windows.main.active"
        :z="state.windows.main.zIndex" @activated="bringToFront('main')" class="window" :draggable="false"
        :drag-cancel="'.pic, .text, [contenteditable=\'true\']'">
        <MainWindow />
      </DraggableResizableVue>
    </Transition>

    <Transition name="window-fade">
      <DraggableResizableVue v-if="state.windows.description.visible" v-model:x="state.windows.description.x"
        v-model:y="state.windows.description.y" v-model:w="state.windows.description.w"
        v-model:h="state.windows.description.h" v-model:active="state.windows.description.active"
        :z="state.windows.description.zIndex" @activated="bringToFront('description')" class="window"
        :draggable="draggable" :drag-cancel="'.pic, .text, [contenteditable=\'true\']'">
        <Description />
      </DraggableResizableVue>
    </Transition>

    <Transition name="window-fade">
      <DraggableResizableVue v-if="state.windows.news.visible" v-model:x="state.windows.news.x"
        v-model:y="state.windows.news.y" v-model:w="state.windows.news.w" v-model:h="state.windows.news.h"
        v-model:active="state.windows.news.active" :z="state.windows.news.zIndex" @activated="bringToFront('news')"
        class="window" :draggable="draggable" :drag-cancel="'.pic, .text, [contenteditable=\'true\']'">
        <News />
      </DraggableResizableVue>
    </Transition>

    <Transition name="window-fade">
      <DraggableResizableVue v-if="state.windows.superevent.visible" v-model:x="state.windows.superevent.x"
        v-model:y="state.windows.superevent.y" v-model:w="state.windows.superevent.w"
        v-model:h="state.windows.superevent.h" v-model:active="state.windows.superevent.active"
        :z="state.windows.superevent.zIndex" @activated="bringToFront('superevent')" class="window" :draggable="draggable">
        <Superevent />
      </DraggableResizableVue>
    </Transition>

    <Transition name="window-fade">
      <Flag v-if="state.windows.flag.visible" :draggable="draggable" />
    </Transition>

    <Transition name="window-fade">
      <DraggableResizableVue v-if="state.windows.event.visible" v-model:x="state.windows.event.x"
        v-model:y="state.windows.event.y" v-model:w="state.windows.event.w" v-model:h="state.windows.event.h"
        v-model:active="state.windows.event.active" :z="state.windows.event.zIndex" @activated="bringToFront('event')"
        class="window" :draggable="draggable" :drag-cancel="'.pic, .text, [contenteditable=\'true\']'">
        <Event />
      </DraggableResizableVue>
    </Transition>

    <Transition name="window-fade">
      <DraggableResizableVue v-if="state.windows.altLeader.visible" 
        v-model:x="state.windows.altLeader.x"
        v-model:y="state.windows.altLeader.y" 
        v-model:w="state.windows.altLeader.w"
        v-model:h="state.windows.altLeader.h" 
        v-model:active="state.windows.altLeader.active"
        :z="state.windows.altLeader.zIndex" 
        @activated="bringToFront('altLeader')"
        class="window" 
        :draggable="draggable" 
        :drag-cancel="'.pic, .text, [contenteditable=\'true\']'">
        <AltLeader :draggable="false" />
      </DraggableResizableVue>
    </Transition>

    <Dialog v-model:visible="settingsVisible" :style="{ minHeight: '60%', fontFamily: 'Aldrich, FZRui' }" header="控制面板"
      id="control-panel" @hide="handleClose" @show="handleShow">
      <Generic :windows="state.windows" v-model:draggable="draggable" />
    </Dialog>

    <PicManager 
      v-model:visible="state.picManagerVisible" 
      :type="state.picManagerType" 
      :targetId="state.picManagerTargetId"
      :resizable="state.picManagerResizable" 
      @update:pic="updatePicture" 
    />

    <div v-if="sidebarVisible && !isZoomed" @click="closeSidebar" style="position: fixed; inset: 0; z-index: 99998; background: rgba(0,0,0,0.4);"></div>

    <Transition name="sidebar-slide">
      <div 
        v-if="sidebarVisible && !isZoomed"
        class="sidebar-panel"
        style="
          position: fixed; right: 0; top: 50%; transform: translateY(-50%);
          z-index: 99999; background: rgba(0, 0, 0, 0.92); padding: 20px;
          border-radius: 12px 0 0 12px; border: 1px solid #7caaaa; border-right: none;
          width: 380px; max-height: 85vh; overflow-y: auto; overflow-x: hidden;
          color: #e0e0e0; box-shadow: 0 8px 25px rgba(0,0,0,0.8);
          font-family: 'FZRuiZHJW', 'Aldrich', sans-serif; pointer-events: auto;
        "
      >
        <p style="margin-bottom: 15px; font-weight: bold; text-align: center; color: #ffcc00; border-bottom: 1px solid #333; padding-bottom: 10px;">文字同步修改</p>

        <div>
          <div id="side-leader" style="margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px dashed #333;">
            <div style="margin-bottom: 8px;"><label style="display: block; font-size: 12px; color: #999;">领袖名称</label><input v-model="state.textLinesTop[2]" style="width: 100%; background: #1a1a1a; border: 1px solid #444; color: #fff; padding: 6px; border-radius: 4px;"></div>
            <div style="margin-bottom: 8px;"><label style="display: block; font-size: 12px; color: #999;">外号</label><input v-model="state.leaderNickname" style="width: 100%; background: #1a1a1a; border: 1px solid #444; color: #fff; padding: 6px; border-radius: 4px;"></div>
            <div style="margin-bottom: 8px;"><label style="display: block; font-size: 12px; color: #999;">国名</label><input v-model="state.textLinesTop[0]" style="width: 100%; background: #1a1a1a; border: 1px solid #444; color: #fff; padding: 6px; border-radius: 4px;"></div>
            <div style="margin-bottom: 8px;"><label style="display: block; font-size: 12px; color: #999;">阵营</label><input v-model="state.textLinesTop[1]" style="width: 100%; background: #1a1a1a; border: 1px solid #444; color: #fff; padding: 6px; border-radius: 4px;"></div>
          </div>

          <div id="side-party" style="margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px dashed #333;">
            <div style="margin-bottom: 8px;"><label style="display: block; font-size: 12px; color: #999;">政党</label><input v-model="state.textLines[0]" style="width: 100%; background: #1a1a1a; border: 1px solid #444; color: #fff; padding: 6px; border-radius: 4px;"></div>
            <div style="margin-bottom: 8px;"><label style="display: block; font-size: 12px; color: #999;">意识形态</label><input v-model="state.textLines[1]" style="width: 100%; background: #1a1a1a; border: 1px solid #444; color: #fff; padding: 6px; border-radius: 4px;"></div>
            <div style="margin-bottom: 8px;"><label style="display: block; font-size: 12px; color: #999;">选举情况</label><input v-model="state.textLines[2]" style="width: 100%; background: #1a1a1a; border: 1px solid #444; color: #fff; padding: 6px; border-radius: 4px;"></div>
            <div style="margin-bottom: 8px;"><label style="display: block; font-size: 12px; color: #999;">国策</label><input v-model="state.focusText" style="width: 100%; background: #1a1a1a; border: 1px solid #444; color: #fff; padding: 6px; border-radius: 4px;"></div>
          </div>

          <div id="side-altLeader" style="margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px dashed #333;">
            <div style="margin-bottom: 8px;"><label style="display: block; font-size: 12px; color: #999;">副职位</label><input v-model="state.altLeaderTitle" style="width: 100%; background: #1a1a1a; border: 1px solid #444; color: #fff; padding: 6px; border-radius: 4px;"></div>
            <div style="margin-bottom: 8px;"><label style="display: block; font-size: 12px; color: #999;">副姓名</label><input v-model="state.altLeaderName" style="width: 100%; background: #1a1a1a; border: 1px solid #444; color: #fff; padding: 6px; border-radius: 4px;"></div>
          </div>

          <div id="side-desc" style="margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px dashed #333;">
            <label style="display: block; font-size: 12px; color: #999; margin-bottom: 6px;">人物介绍正文</label>
            <textarea v-model="state.descBodyText" style="width: 100%; background: #1a1a1a; border: 1px solid #444; color: #fff; padding: 6px; border-radius: 4px; min-height: 150px; resize: vertical; font-size: 13px;"></textarea>
          </div>

          <div id="side-super" style="margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px dashed #333;">
            <div style="margin-bottom: 8px;"><label style="display: block; font-size: 12px; color: #999;">超事件标题</label><input v-model="state.superTitle" style="width: 100%; background: #1a1a1a; border: 1px solid #444; color: #fff; padding: 6px; border-radius: 4px;"></div>
            <div style="margin-bottom: 8px;"><label style="display: block; font-size: 12px; color: #999;">按钮</label><input v-model="state.superButtonText" style="width: 100%; background: #1a1a1a; border: 1px solid #444; color: #fff; padding: 6px; border-radius: 4px;"></div>
            <div style="margin-bottom: 8px;"><label style="display: block; font-size: 12px; color: #999;">名言</label><textarea v-model="state.superMotto" style="width: 100%; background: #1a1a1a; border: 1px solid #444; color: #fff; padding: 6px; border-radius: 4px; min-height: 80px; resize: vertical;"></textarea></div>
          </div>

          <div id="side-event" style="margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px dashed #333;">
            <div style="margin-bottom: 8px;"><label style="display: block; font-size: 12px; color: #999;">事件标题</label><input v-model="state.eventTitle" style="width: 100%; background: #1a1a1a; border: 1px solid #444; color: #fff; padding: 6px; border-radius: 4px;"></div>
            <div style="margin-bottom: 8px;"><label style="display: block; font-size: 12px; color: #999;">事件正文</label><textarea v-model="state.eventBody" style="width: 100%; background: #1a1a1a; border: 1px solid #444; color: #fff; padding: 6px; border-radius: 4px; min-height: 150px; resize: vertical; font-size: 13px;"></textarea></div>
            <div style="margin-bottom: 8px;"><label style="display: block; font-size: 12px; color: #999;">事件按钮</label><input v-model="state.eventButtonText" style="width: 100%; background: #1a1a1a; border: 1px solid #444; color: #fff; padding: 6px; border-radius: 4px;"></div>
          </div>

          <div id="side-news" style="margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px dashed #333;">
            <div style="margin-bottom: 8px;"><label style="display: block; font-size: 12px; color: #999;">新闻标题</label><input v-model="state.newsTitle" style="width: 100%; background: #1a1a1a; border: 1px solid #444; color: #fff; padding: 6px; border-radius: 4px;"></div>
            <div style="margin-bottom: 8px;"><label style="display: block; font-size: 12px; color: #999;">新闻正文</label><textarea v-model="state.newsBody" style="width: 100%; background: #1a1a1a; border: 1px solid #444; color: #fff; padding: 6px; border-radius: 4px; min-height: 150px; resize: vertical; font-size: 13px;"></textarea></div>
            <div style="margin-bottom: 8px;"><label style="display: block; font-size: 12px; color: #999;">新闻按钮</label><input v-model="state.newsButtonText" style="width: 100%; background: #1a1a1a; border: 1px solid #444; color: #fff; padding: 6px; border-radius: 4px;"></div>
          </div>

          <div style="margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px dashed #333;">
            <button @click="openPieCenterPicker" style="width: 100%; background: #7caaaa; color: #000; border: none; border-radius: 4px; padding: 10px; font-size: 14px; font-weight: bold; cursor: pointer;">
              设置饼图图片
            </button>
          </div>
        </div>

        <div style="margin-top: 20px; padding-top: 10px; border-top: 1px solid #333; text-align: center;">
          <button @click="closeSidebar" style="width: 100%; background: transparent; color: #999; border: 1px solid #666; border-radius: 4px; padding: 8px; font-size: 14px; transition: all 0.2s;">
            关闭
          </button>
        </div>
      </div>
    </Transition>

    <Transition name="window-fade">
      <div v-if="showAnnouncement" style="position: fixed; inset: 0; z-index: 999999; background: rgba(0,0,0,0.7); display: flex; justify-content: center; align-items: center; backdrop-filter: blur(4px);">
        <div style="background: #111; border: 2px solid #7caaaa; border-radius: 8px; width: 90%; max-width: 500px; padding: 25px; box-shadow: 0 10px 30px rgba(0,0,0,0.8); font-family: 'FZRuiZHJW', 'Aldrich', sans-serif; color: #e0e0e0;">
          <h2 style="margin-top: 0; color: #ffcc00; text-align: center; border-bottom: 1px solid #444; padding-bottom: 15px; letter-spacing: 2px;">操 作 逻 辑 更 新</h2>
          
          <div style="font-size: 14px; line-height: 1.8; margin-bottom: 20px;">
            <p>为了让手机端也能完美编辑，我们对操作逻辑进行了重大升级：</p>
            <ul style="padding-left: 20px; color: #aaa;">
              <li style="margin-bottom: 8px;"><strong style="color: #fff;">点击文字：</strong>右侧会自动滑出对应的修改面板，直接输入即可，无需再原地编辑。</li>
              <li style="margin-bottom: 8px;"><strong style="color: #fff;">点击图片：</strong>依然会正常弹出图片替换框。</li>
              <li style="margin-bottom: 8px;"><strong style="color: #fff;">放大页面：</strong>如果您双指放大页面查看细节，侧边栏将自动禁用，不挡视线。</li>
            </ul>
            <p style="font-size: 12px; color: #888; margin-top: 15px;">* 点击空白区域（灰色遮罩）可直接关闭侧边栏。</p>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #333; padding-top: 15px;">
            <label style="display: flex; align-items: center; gap: 8px; font-size: 13px; color: #999; cursor: pointer;">
              <input type="checkbox" v-model="dontShowAgain" style="width: 16px; height: 16px; accent-color: #7caaaa; cursor: pointer;" />
              不再提示
            </label>
            <button @click="closeAnnouncement" style="background: #7caaaa; color: #000; font-weight: bold; font-size: 14px; border: none; padding: 8px 24px; border-radius: 4px; cursor: pointer; transition: all 0.2s;">
              我知道了
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style>
.window { position: absolute; }
::-webkit-scrollbar { width: 6px; }
::-webkit-scrollbar-track { background: #1a1a1a; border-radius: 4px; }
::-webkit-scrollbar-thumb { background: #7caaaa; border-radius: 4px; }
::-webkit-scrollbar-thumb:hover { background: #5f8a8a; }

.sidebar-panel input,
.sidebar-panel textarea,
.sidebar-panel button {
  font-family: 'FZRuiZHJW', 'Aldrich', sans-serif !important;
}

.window-fade-enter-active,
.window-fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.window-fade-enter-from { opacity: 0; transform: scale(0.95); }
.window-fade-leave-to { opacity: 0; transform: scale(0.95); }

.sidebar-slide-enter-active {
  transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s ease;
}
.sidebar-slide-leave-active {
  transition: transform 0.3s cubic-bezier(0.4, 0, 1, 1), opacity 0.3s ease;
}
.sidebar-slide-enter-from {
  transform: translateY(-50%) translateX(100%);
  opacity: 0;
}
.sidebar-slide-leave-to {
  transform: translateY(-50%) translateX(100%);
  opacity: 0;
}
</style>