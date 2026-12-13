<script setup>
import { inject } from "vue";
import { state } from "@/utils/state.js"; // 👈 直接引入 state

const openSidebarTo = inject('openSidebarTo', () => {});
</script>

<template>
  <div class="draggable" id="superwindow" style="position: absolute; z-index: 4; scale: 0.65; left: -70px; top: -150px;">
    <img src="/template/super_frame.png" style="position: relative; z-index: 1" data-modifiable="true" data-type="super" data-resizable="false" data-target-id="superpic" />
    <div style="position: absolute; top: 105px; left: 35px; width: 930px">
      <img id="superpic" class="pic" src="/preset/german_civil_war.png" style="height: inherit; width: inherit; z-index: 0" />
    </div>

    <div @click.stop="openSidebarTo('super')" style="position: absolute; display: flex; left: 230px; top: 19px; justify-content: center; align-items: center; inline-size: 570px; z-index: 5; pointer-events: none;;">
      <p style="position: relative; color: #c6c6c8; font-family: Aldrich, FZRui; font-size: 32px; text-align: center; margin: 0; pointer-events: auto; paint-order: stroke; -webkit-text-stroke: 3px #000000; text-stroke: 6px #000000;" v-html="state.superTitle"></p>
    </div>

    <div @click.stop="openSidebarTo('super')" style="position: absolute; top: 848px; left: 325px; z-index: 5;">
      <div style="position: relative; width: 340px; height: 36px; background: url(&quot;/template/spacebar.png&quot;) no-repeat; border: none; scale: 1.6; color: #ffffff; font-family: Bombard, FZWH; font-size: 21px; text-align: center; line-height: 36px; pointer-events: none; paint-order: stroke; -webkit-text-stroke: 3px #000000; text-stroke: 6px #000000;" v-html="state.superButtonText"></div>
    </div>

    <div @click.stop="openSidebarTo('super')" style="position: absolute; left: 60px; top: 557px; z-index: 5; pointer-events: none;">
      <p style="position: relative; width: 900px; text-align: right; color: #ffffff; font-family: Bombard, FZWH; font-size: 35px; white-space: pre-wrap; pointer-events: auto; paint-order: stroke; -webkit-text-stroke: 3px #000000; text-stroke: 6px #000000;" v-html="state.superMotto"></p>
    </div>
  </div>
</template>