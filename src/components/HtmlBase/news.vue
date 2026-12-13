<script setup>
import { inject } from "vue";
import { state } from "@/utils/state.js";

const openSidebarTo = inject('openSidebarTo', () => {});
</script>

<template>
  <div class="draggable" id="newswindow">
    <div class="news-content">
      <img id="newsbg" class="pic" src="/template/news/event_news_bg.png" style="position: relative; width: 460px; height: 560px; top: 10px" data-modifiable="true" data-type="newsbg" data-resizable="false" data-target-id="newsbg" />
      <img id="newspic" class="pic" src="/preset/GER_german_civil_war.png" style="position: absolute; top: 165px; left: 17px; width: 135px; height: 367px;" data-modifiable="true" data-type="news" data-resizable="false" data-target-id="newspic" />

      <!-- 👇 标题：换成 FZ_HT -->
      <div @click.stop="openSidebarTo('news')" style="position: absolute; display: flex; left: 40px; top: 155px; justify-content: center; align-items: center; inline-size: 400px; pointer-events: none; ">
        <p id="newstitle" class="text" style="position: absolute; color: #000000; text-align: center; font-family: FZ_HT, OldTypeNr, FZRui, sans-serif; font-size: 22px; width: 100%; outline: none; pointer-events: auto;">
          {{ state.newsTitle }}
        </p>
      </div>

      <!-- 👇 正文：换成 FZ_HT -->
      <span id="newsbody" class="text" @click.stop="openSidebarTo('news')" style="font-family: FZ_HT, OldTypeNr, FZRui, sans-serif; position: absolute; left: 170px; top: 170px; color: #000000; inline-size: 265px; text-align: left; font-size: 15px; line-height: 1; white-space: pre-line; outline: none; pointer-events: auto; ">{{ state.newsBody }}</span>

      <!-- 👇 按钮：换成 FZ_HT -->
      <button id="newsbutton" class="button text" @click.stop="openSidebarTo('news')" style="position: absolute; top: 480px; left: 105px; transition: 0.2s; background: url(&quot;/template/news/event_option_entry.png&quot;) no-repeat; border: none; width: 350px; height: 50px; font-family: FZ_HT, OldTypeNr, FZRui, sans-serif; font-size: 16px; color: #000000; pointer-events: auto;">
        {{ state.newsButtonText }}
      </button>
    </div>
  </div>
</template>

<style scoped>
#newswindow { position: absolute; z-index: 4; top: 50px; left: 45px; overflow: hidden; }
.news-content { position: relative; width: 600px; height: 600px; transform: scale(0.9); transform-origin: top left; }
</style>

<!-- 👇 全局注册 FZ_HT 字体 -->
<style>
@font-face {
  font-family: 'FZ_HT';
  src: url('/fonts/FZ_HT.ttf') format('truetype');
  font-weight: normal;
  font-style: normal;
  font-display: swap;
}
</style>