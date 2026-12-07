<template>
  <q-layout view="lHh Lpr lFf" class="spotwave-layout">
    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
// Main application layout. Page content is rendered by Vue Router.
</script>

<style>
html,
body,
#q-app {
  width: 100%;
  height: 100%;
  min-height: 100%;
  margin: 0;
  background: #050907;
}

body {
  overflow: hidden;
}

* {
  box-sizing: border-box;
}
</style>
