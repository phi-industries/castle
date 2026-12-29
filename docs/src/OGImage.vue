<script setup lang="ts">
import type { PropType } from 'vue'
import type { OGImageProps } from 'vuesho/og'

import logo from '../public/favicon.svg?inline'

const { title, description, site } = defineProps({
  title: String,
  description: String,
  site: { type: Object as PropType<OGImageProps['site']>, required: true },
})
</script>

<template>
  <div
    :lang="site.lang"
    :dir="site.dir"
    style="display: flex; width: 100%; height: 100%; background: #fffcf0; color: #292318"
  >
    <div
      style="display: flex; flex-direction: column; flex: 1; min-width: 0; padding: 56px 64px 48px"
    >
      <p style="margin: 0; color: #725718; font-size: 16px; font-weight: 650; letter-spacing: 2px">
        DOCUMENTATION
      </p>

      <div
        style="display: flex; flex: 1; flex-direction: column; justify-content: center; gap: 20px"
      >
        <p
          style="
            margin: 0;
            font-size: 76px;
            font-weight: 750;
            letter-spacing: -3px;
            line-height: 1.05;
          "
        >
          {{ title }}
        </p>
        <p v-if="description" style="margin: 0; color: #655640; font-size: 30px; line-height: 1.35">
          {{ description }}
        </p>
      </div>

      <div
        style="
          display: flex;
          border-top: 1px solid #e6d39c;
          padding-top: 20px;
          color: #725718;
          font-size: 16px;
          font-weight: 650;
          letter-spacing: 2px;
        "
      >
        TYPE-SAFE BULLMQ
      </div>
    </div>

    <div
      style="
        display: flex;
        width: 424px;
        flex-shrink: 0;
        align-items: center;
        justify-content: center;
        background: #f5e9c2;
        border-left: 1px solid #e6d39c;
      "
    >
      <div
        style="
          display: flex;
          width: 346px;
          height: 346px;
          align-items: center;
          justify-content: center;
          border: 1px solid #d9bd67;
          border-radius: 50%;
        "
      >
        <div
          style="
            display: flex;
            width: 304px;
            height: 304px;
            align-items: center;
            justify-content: center;
            background: #fffcf0;
            border: 1px solid #d9bd67;
            border-radius: 50%;
          "
        >
          <img :src="logo" :alt="site.name" width="264" height="264" style="border-radius: 50%" />
        </div>
      </div>
    </div>
  </div>
</template>
