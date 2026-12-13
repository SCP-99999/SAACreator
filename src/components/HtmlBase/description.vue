<script setup>
import { onMounted, nextTick, inject } from "vue";
import { state } from "@/utils/state.js";

const openSidebarTo = inject('openSidebarTo', () => {});
let zIndexCounter = 10;

const prioritizeWindow = (event) => {
  const target = event.target.closest(".draggable");
  if (target) {
    zIndexCounter++;
    target.style.zIndex = zIndexCounter;
  }
};

const adjustContainerSize = async () => {
  await nextTick(); 
  const container = document.getElementById("descwindow");
  const content = document.getElementById("desc");
  if (container && content) {
    const contentRect = content.getBoundingClientRect();
    container.style.width = contentRect.width + 2 + "px"; 
    container.style.height = contentRect.height + 2 + "px"; 
  }
};

onMounted(async () => {
  const windowElement = document.getElementById("descwindow");
  if (windowElement) windowElement.addEventListener("mousedown", prioritizeWindow);
  await nextTick();
  setTimeout(adjustContainerSize, 0);
});

onMounted(() => {
  const content = document.getElementById("desc");
  if (content) {
    const observer = new MutationObserver(() => { setTimeout(adjustContainerSize, 50); });
    observer.observe(content, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['style', 'class'] });
  }
});
</script>

<template>
  <div class="draggable resizable" id="descwindow"
    style="position: absolute; z-index: 4; display: inline-block; background-color: transparent; border: none;">
    
    <img src="/template/frame.png" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; z-index: 0; display: block; object-fit: fill;">

    <!-- 👇 给 #desc 加上 @click.stop 和 pointer-events: auto; -->
    <div id="desc" class="text" @click.stop="openSidebarTo('desc')" style="
      position: relative;
      display: inline-block;
      z-index: 1;
      font-family: Aldrich, FZRui;
      font-size: 14.6px;
      line-height: 18px;
      background-color: transparent;
      width: 360px;
      padding: 12px 18px; 
      min-height: min-content;
      color: #c2ac89;
      white-space: pre-wrap;
      outline: none;
      pointer-events: auto;
    ">
      <span style="color: #cccc00; -webkit-text-stroke: 4px #000000; paint-order: stroke fill;" v-html="state.textLinesTop[2]"></span><br />
      <img :src="state.flagImageSrc" style="height: 14px; width: auto; vertical-align: middle; display: inline-block; margin-right: 4px; pointer-events: none;" />
      <span style="color: #ffcc00; -webkit-text-stroke: 3px #000000; paint-order: stroke fill;" v-html="state.textLinesTop[0]"></span>
      <span style="color: #c6c6c8; -webkit-text-stroke: 3px #000000; paint-order: stroke fill;">的领导人</span>
      <br />
      <br v-if="state.leaderNickname" />
      <span v-if="state.leaderNickname" style="color: #cccc00; -webkit-text-stroke: 3px #000000; paint-order: stroke fill;" v-html="state.leaderNickname"></span>
      <br v-if="state.leaderNickname" />
      <span style="color: #c2ac89; -webkit-text-stroke: 3px #000000; paint-order: stroke fill;">--------------</span><br />
      <span v-html="state.descBodyText" style="white-space: pre-wrap; color: #c2ac89; -webkit-text-stroke: 3px #000000; paint-order: stroke fill; display: inline-block; pointer-events: none;"></span>
    </div>
  </div>
</template>