
<template>
  <q-page class="spot-page">
    <audio
      ref="audioEl"
      preload="none"
      @timeupdate="updateProgress"
      @loadedmetadata="updateDuration"
      @play="isPlaying = true"
      @pause="isPlaying = false"
      @ended="handleEnded"
      @error="handleAudioError"
    ></audio>

    <div class="app-shell">

      <!-- SIDEBAR -->
      <aside class="sidebar panel">
        <div class="brand">
          <div class="brand-icon">
            <q-icon name="graphic_eq" />
          </div>
          <span>Spot<span class="green">Wave</span></span>
        </div>

        <p class="nav-label">MENU</p>

        <button
          v-for="item in navItems"
          :key="item.label"
          class="nav-item"
          :class="{ active: activeNav === item.label }"
          @click="navigateTo(item.label)"
        >
          <q-icon :name="item.icon" />
          <span>{{ item.label }}</span>
        </button>

        <div class="library-heading">
          <p class="nav-label">YOUR LIBRARY</p>
        </div>

        <button
          class="nav-item"
          @click="navigateTo('Liked Songs')"
        >
          <q-icon name="favorite" />
          <span>Liked Songs</span>
        </button>

        <div class="playlist-area">
          <p class="nav-label">DISCOVER MUSIC</p>

          <button
            v-for="section in genreSections"
            :key="section.name"
            class="playlist-link"
            @click="navigateTo(section.name)"
          >
            <span class="playlist-dot"></span>
            {{ section.name }}
          </button>
        </div>

        <div class="premium-card">
          <q-icon name="graphic_eq" size="24px" />
          <h4>Discover More</h4>
          <p>Find your next favorite sound.</p>
          <button @click="navigateTo('Home')">
            Explore Music
          </button>
        </div>
      </aside>

      <!-- MAIN -->
      <main class="main-column">

        <header class="topbar">
          <div class="history-buttons">
            <button aria-label="Back" :disabled="historyIndex <= 0" @click="goBack">
              <q-icon name="chevron_left" />
            </button>
            <button aria-label="Forward" :disabled="historyIndex >= navigationHistory.length - 1" @click="goForward">
              <q-icon name="chevron_right" />
            </button>
          </div>

          <q-input
            v-model="searchQuery"
            dark
            dense
            rounded
            outlined
            clearable
            placeholder="Search songs, artists..."
            class="search-input"
            @keyup.enter="searchMusic"
          >
            <template #prepend>
              <q-icon name="search" />
            </template>

            <template #append>
              <q-icon
                v-if="searching"
                name="hourglass_empty"
                class="search-icon"
              />
              <q-icon
                v-else
                name="arrow_forward"
                class="search-icon"
                @click="searchMusic"
              />
            </template>
          </q-input>

          <button class="profile-button" @click="profileMenuOpen = !profileMenuOpen" :aria-expanded="profileMenuOpen">
            <div class="avatar">YK</div>
            <span>Yahya</span>
            <q-icon :name="profileMenuOpen ? 'keyboard_arrow_up' : 'keyboard_arrow_down'" />
          </button>
          <div v-if="profileMenuOpen" class="profile-menu">
            <strong>SpotWave Profile</strong>
            <span>Local desktop session</span>
            <button type="button" @click="profileMenuOpen = false">Close</button>
          </div>
        </header>

        <!-- MOBILE NAV -->
        <nav class="mobile-nav">
          <button
            v-for="item in navItems"
            :key="item.label"
            :class="{ active: activeNav === item.label }"
            @click="navigateTo(item.label)"
          >
            <q-icon :name="item.icon" />
            <span>{{ item.label }}</span>
          </button>
        </nav>

        <div class="content-scroll">

          <!-- HOME -->
          <template v-if="activeNav === 'Home'">

            <section class="hero-banner">
              <div class="hero-content">
                <span class="hero-tag">
                  <q-icon name="graphic_eq" />
                  YOUR SOUND. YOUR WORLD.
                </span>

                <h1>
                  Music makes<br />
                  life <span>better.</span>
                </h1>

                <p>
                  Discover your sound. Feel every beat.
                  Experience music differently.
                </p>

                <button
                  class="hero-button"
                  @click="navigateTo('Explore')"
                >
                  Explore Music
                  <q-icon name="arrow_forward" />
                </button>
              </div>

              <div class="hero-art">
                <div class="hero-circle"></div>
                <div class="hero-ring"></div>
                <q-icon
                  name="headphones"
                  class="hero-headphones"
                />

                <div class="sound-bars">
                  <span v-for="n in 16" :key="n"></span>
                </div>
              </div>
            </section>

            <!-- TRENDING -->
            <section class="music-section">
              <div class="section-heading">
                <div>
                  <span class="section-kicker">
                    POPULAR ON AUDIUS
                  </span>
                  <h2>Trending <span>Now</span></h2>
                </div>

                <button
                  class="view-all"
                  @click="loadTrending"
                >
                  Refresh ↻
                </button>
              </div>

              <div v-if="loadingTrending" class="loading-state">
                <q-spinner-dots
                  color="positive"
                  size="35px"
                />
                <span>Discovering music...</span>
              </div>

              <div v-else class="track-grid">
                <button
                  v-for="track in trendingTracks"
                  :key="track.id"
                  class="track-card"
                  :class="{
                    selected: currentTrack?.id === track.id
                  }"
                  @click="playTrack(track, trendingTracks)"
                >
                  <div class="track-cover">
                    <img
                      v-if="getArtwork(track)"
                      :src="getArtwork(track)"
                      :alt="track.title"
                      loading="lazy"
                    />

                    <q-icon
                      v-else
                      name="music_note"
                    />

                    <div class="cover-play">
                      <q-icon
                        :name="
                          currentTrack?.id === track.id && isPlaying
                            ? 'pause'
                            : 'play_arrow'
                        "
                      />
                    </div>
                  </div>

                  <div class="track-info">
                    <strong>{{ track.title }}</strong>
                    <span>{{ getArtist(track) }}</span>
                  </div>
                </button>
              </div>

              <p v-if="trendingError" class="error-message">
                {{ trendingError }}
              </p>
            </section>

<!-- GLOBAL TOP TRACKS -->
<section class="music-section">
  <div class="section-heading">
    <div>
      <span class="section-kicker">POWERED BY LAST.FM</span>
      <h2>Global <span>Top Tracks</span></h2>
    </div>
  </div>

  <div v-if="loadingLastfm" class="loading-state">
    <q-spinner-dots color="positive" size="30px" />
    Loading global charts...
  </div>

  <div v-else class="track-grid">
    <button
  v-for="track in globalTopTracks"
  :key="track.mbid || track.name + track.artist.name"
  class="track-card lastfm-card"
  @click="playLastfmTrack(track)"
>
      <div class="track-cover">
        <img
          v-if="getLastfmImage(track.image)"
          :src="getLastfmImage(track.image)"
          :alt="track.name"
          loading="lazy"
        />
        <q-icon v-else name="music_note" />
      </div>

      <div class="track-info">
        <strong>{{ track.name }}</strong>
        <span>{{ track.artist.name }}</span>
      </div>
    </button>
  </div>
</section>

<!-- POPULAR ARTISTS -->
<section class="music-section">
  <div class="section-heading">
    <div>
      <span class="section-kicker">WORLDWIDE DISCOVERY</span>
      <h2>Popular <span>Artists</span></h2>
    </div>
  </div>

  <div v-if="loadingLastfm" class="loading-state">
    <q-spinner-dots color="positive" />
    Loading popular artists...
  </div>

  <div v-else class="track-grid">
    <a
      v-for="artist in popularArtists"
      :key="artist.mbid || artist.name"
      class="track-card lastfm-card"
      :href="artist.url"
      target="_blank"
      rel="noopener noreferrer"
    >
      <div class="track-cover">
        <img
          v-if="getLastfmImage(artist.image)"
          :src="getLastfmImage(artist.image)"
          :alt="artist.name"
          loading="lazy"
        />
        <q-icon v-else name="person" />
      </div>

      <div class="track-info">
        <strong>{{ artist.name }}</strong>
        <span>{{ Number(artist.listeners || 0).toLocaleString() }} listeners</span>
      </div>
    </a>
  </div>
</section>

<p v-if="lastfmError" class="error-message">
  {{ lastfmError }}
</p>

            <!-- LANGUAGE CATEGORIES -->
            <section
              v-for="section in genreSections"
              :key="section.name"
              class="music-section"
            >
              <div class="section-heading">
                <div>
                  <span class="section-kicker">
                    EXPLORE BY LANGUAGE
                  </span>
                  <h2>{{ section.name }}</h2>
                </div>
                <button
                  class="view-all"
                  @click="navigateTo(section.name)"
                >
                  See All →
                </button>
              </div>

              <div
                v-if="section.loading"
                class="loading-state small-loading"
              >
                <q-spinner-dots color="positive" />
                <span>Loading {{ section.name }}...</span>
              </div>

              <div v-else class="track-grid">
                <button
                  v-for="track in section.tracks.slice(0, 4)"
                  :key="track.id"
                  class="track-card"
                  :class="{
                    selected: currentTrack?.id === track.id
                  }"
                  @click="playTrack(track, section.tracks)"
                >
                  <div class="track-cover">
                    <img
                      v-if="getArtwork(track)"
                      :src="getArtwork(track)"
                      :alt="track.title"
                      loading="lazy"
                    />
                    <q-icon v-else name="music_note" />

                    <div class="cover-play">
                      <q-icon name="play_arrow" />
                    </div>
                  </div>

                  <div class="track-info">
                    <strong>{{ track.title }}</strong>
                    <span>{{ getArtist(track) }}</span>
                  </div>
                </button>
              </div>

              <p
                v-if="!section.loading && !section.tracks.length"
                class="empty-message"
              >
                No tracks found in this category yet.
              </p>
            </section>

          </template>

          <!-- SEARCH RESULTS -->
          <section
            v-else-if="activeNav === 'Search'"
            class="music-section"
          >
            <div class="section-heading">
              <div>
                <span class="section-kicker">MUSIC DISCOVERY</span>
                <h2>Search <span>Results</span></h2>
              </div>
            </div>

            <div v-if="searching" class="loading-state">
              <q-spinner-dots color="positive" size="35px" />
              <span>Searching music...</span>
            </div>

            <div v-else class="track-grid">
              <button
                v-for="track in searchResults"
                :key="track.id"
                class="track-card"
                @click="playTrack(track, searchResults)"
              >
                <div class="track-cover">
                  <img
                    v-if="getArtwork(track)"
                    :src="getArtwork(track)"
                    :alt="track.title"
                  />
                  <q-icon v-else name="music_note" />
                  <div class="cover-play">
                    <q-icon name="play_arrow" />
                  </div>
                </div>

                <div class="track-info">
                  <strong>{{ track.title }}</strong>
                  <span>{{ getArtist(track) }}</span>
                </div>
              </button>
            </div>

            <p v-if="searchError" class="error-message">
              {{ searchError }}
            </p>

            <p
              v-if="!searching && !searchError && !searchResults.length"
              class="empty-message"
            >
              Search for a song or artist above.
            </p>
          </section>

          <!-- LIKED SONGS -->
          <section
            v-else-if="activeNav === 'Liked Songs'"
            class="music-section"
          >
            <div class="section-heading">
              <div>
                <span class="section-kicker">YOUR COLLECTION</span>
                <h2>Liked <span>Songs</span></h2>
              </div>
            </div>

            <div class="track-grid">
              <button
                v-for="track in favoriteTracks"
                :key="track.id"
                class="track-card"
                @click="playTrack(track, favoriteTracks)"
              >
                <div class="track-cover">
                  <img
                    v-if="getArtwork(track)"
                    :src="getArtwork(track)"
                    :alt="track.title"
                  />
                  <q-icon v-else name="music_note" />
                  <div class="cover-play">
                    <q-icon name="play_arrow" />
                  </div>
                </div>

                <div class="track-info">
                  <strong>{{ track.title }}</strong>
                  <span>{{ getArtist(track) }}</span>
                </div>
              </button>
            </div>

            <p v-if="!favoriteTracks.length" class="empty-message">
              You haven't liked any songs yet.
            </p>
          </section>

          <!-- EXPLORE -->
          <section v-else-if="activeNav === 'Explore'" class="music-section">
            <div class="section-heading">
              <div>
                <span class="section-kicker">FIND YOUR NEXT SOUND</span>
                <h2>Explore <span>Music</span></h2>
              </div>
            </div>
            <div class="track-grid explore-grid">
              <button
                v-for="section in genreSections"
                :key="section.name"
                class="track-card explore-card"
                type="button"
                @click="navigateTo(section.name)"
              >
                <div class="track-cover"><q-icon name="library_music" /></div>
                <div class="track-info">
                  <strong>{{ section.name }}</strong>
                  <span>Explore this collection</span>
                </div>
              </button>
            </div>
          </section>

          <!-- RADIO -->
          <section v-else-if="activeNav === 'Radio'" class="music-section">
            <div class="section-heading">
              <div>
                <span class="section-kicker">A MIX MADE FROM DISCOVERY</span>
                <h2>SpotWave <span>Radio</span></h2>
              </div>
            </div>
            <div class="radio-panel">
              <q-icon name="radio" size="42px" />
              <div>
                <h3>Start a music session</h3>
                <p>Play a mix from the tracks currently available in SpotWave.</p>
              </div>
              <button class="hero-button" type="button" @click="startRadio">
                Start Radio <q-icon name="play_arrow" />
              </button>
            </div>
            <div v-if="trendingTracks.length" class="track-grid">
              <button
                v-for="track in trendingTracks"
                :key="track.id"
                class="track-card"
                type="button"
                @click="playTrack(track, trendingTracks)"
              >
                <div class="track-cover">
                  <img v-if="getArtwork(track)" :src="getArtwork(track)" :alt="track.title" loading="lazy" />
                  <q-icon v-else name="music_note" />
                  <div class="cover-play"><q-icon name="play_arrow" /></div>
                </div>
                <div class="track-info">
                  <strong>{{ track.title }}</strong>
                  <span>{{ getArtist(track) }}</span>
                </div>
              </button>
            </div>
          </section>

          <!-- CATEGORY DETAILS -->

<template v-else>
  <section
    v-for="section in genreSections.filter(s => s.name === activeNav)"
    :key="section.name"
    class="music-section"
  >
    <div class="section-heading">
      <div>
        <span class="section-kicker">SPOTWAVE DISCOVERY</span>
        <h2>{{ section.name }}</h2>
      </div>
    </div>

    <div v-if="section.loading" class="loading-state">
      <q-spinner-dots color="positive" />
      Loading music...
    </div>

    <div v-else class="track-grid">
      <button
        v-for="track in section.tracks"
        :key="track.id"
        class="track-card"
        @click="playTrack(track, section.tracks)"
      >
        <div class="track-cover">
          <img
            v-if="getArtwork(track)"
            :src="getArtwork(track)"
            :alt="track.title"
          />
          <q-icon v-else name="music_note" />
          <div class="cover-play">
            <q-icon name="play_arrow" />
          </div>
        </div>

        <div class="track-info">
          <strong>{{ track.title }}</strong>
          <span>{{ getArtist(track) }}</span>
        </div>
      </button>
    </div>

    <p
      v-if="!section.loading && !section.tracks.length"
      class="empty-message"
    >
      No music available in this category yet.
    </p>
  </section>

  <section
    v-if="!genreSections.some(s => s.name === activeNav)"
    class="music-section"
  >
    <h2>{{ activeNav }}</h2>
    <p class="empty-message">
      Explore your music collection from SpotWave Home.
    </p>
  </section>
</template>


        </div>
      </main>

      <!-- NOW PLAYING -->
      <aside class="now-playing panel">
        <div class="now-header">
          <div>
            <span class="live-dot"></span>
            NOW PLAYING
          </div>
          <button class="now-refresh" type="button" aria-label="Refresh music charts" @click="loadLastfmCharts"><q-icon name="refresh" /></button>
        </div>

        <template v-if="currentTrack">
          <div class="now-cover">
            <img
              v-if="getArtwork(currentTrack)"
              :src="getArtwork(currentTrack)"
              :alt="currentTrack.title"
            />
            <q-icon v-else name="music_note" />
            <div class="now-cover-label">SPOTWAVE</div>
          </div>

          <div class="now-track">
            <div>
              <h3>{{ currentTrack.title }}</h3>
              <p>{{ getArtist(currentTrack) }}</p>
            </div>

            <button
              class="heart-button"
              :class="{ liked: isLiked(currentTrack) }"
              @click="toggleLike(currentTrack)"
            >
              <q-icon
                :name="
                  isLiked(currentTrack)
                    ? 'favorite'
                    : 'favorite_border'
                "
              />
            </button>
          </div>
        </template>

        <div v-else class="empty-now">
          <q-icon name="headphones" size="55px" />
          <h3>Nothing playing</h3>
          <p>Choose a song and start listening.</p>
        </div>

        <div class="lyrics-card">
          <span>YOUR MUSIC</span>
          <h4>Discover your next favorite.</h4>
          <p>Explore sounds from around the world.</p>
        </div>

        <div class="equalizer-card">
          <q-icon name="graphic_eq" size="25px" />
          <div>
            <strong>Sound Experience</strong>
            <span>Powered by Audius API</span>
          </div>
        </div>

      </aside>
    </div>

    <!-- BOTTOM PLAYER -->
    <footer class="player-bar">

      <div class="player-song">
        <div class="player-cover">
          <img
            v-if="currentTrack && getArtwork(currentTrack)"
            :src="getArtwork(currentTrack)"
            alt=""
          />
          <q-icon v-else name="music_note" />
        </div>

        <div class="player-track-info">
          <strong>
            {{ currentTrack?.title || 'SpotWave' }}
          </strong>
          <span>
            {{ currentTrack ? getArtist(currentTrack) : 'Choose a song' }}
          </span>
        </div>

        <button
          v-if="currentTrack"
          class="player-heart"
          :class="{ liked: isLiked(currentTrack) }"
          @click="toggleLike(currentTrack)"
          aria-label="Like song"
        >
          <q-icon
            :name="isLiked(currentTrack) ? 'favorite' : 'favorite_border'"
          />
        </button>
      </div>

      <div class="player-controls">
        <div class="control-buttons">
          <button
            class="control-button"
            :class="{ toggled: shuffleEnabled }"
            @click="shuffleEnabled = !shuffleEnabled"
            aria-label="Shuffle"
          >
            <q-icon name="shuffle" />
          </button>

          <button
            class="control-button"
            @click="playPrevious"
            :disabled="!currentTrack"
            aria-label="Previous"
          >
            <q-icon name="skip_previous" />
          </button>

          <button
            class="main-play"
            @click="togglePlayback"
            :disabled="!currentTrack"
            aria-label="Play or pause"
          >
            <q-icon
              :name="isPlaying ? 'pause' : 'play_arrow'"
            />
          </button>

          <button
            class="control-button"
            @click="playNext"
            :disabled="!currentTrack"
            aria-label="Next"
          >
            <q-icon name="skip_next" />
          </button>

          <button
            class="control-button"
            :class="{ toggled: repeatEnabled }"
            @click="repeatEnabled = !repeatEnabled"
            aria-label="Repeat"
          >
            <q-icon name="repeat" />
          </button>
        </div>

        <div class="progress-row">
          <span>{{ formatDuration(currentTime) }}</span>

          <input
            class="progress-input"
            type="range"
            min="0"
            :max="duration || 1"
            step="1"
            :value="currentTime"
            :disabled="!currentTrack || !duration"
            @input="seekAudio"
          />

          <span>{{ formatDuration(duration) }}</span>
        </div>

        <p v-if="audioError" class="audio-error">
          {{ audioError }}
        </p>
      </div>

      <div class="player-volume">
        <q-icon name="volume_up" />
        <input
          class="volume-input"
          type="range"
          min="0"
          max="1"
          step="0.01"
          v-model.number="volume"
          @input="changeVolume"
        />
      </div>

    </footer>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'

import {
  getGlobalTopTracks,
  getGlobalTopArtists,
  getLastfmImage
} from '../services/lastfm'

import {
  searchTracks,
  getTrendingTracks,
  getStreamUrl,
  getArtwork,
  getArtist,
  formatDuration
} from '../services/audius'

// NAVIGATION
const navItems = [
  { label: 'Home', icon: 'home' },
  { label: 'Search', icon: 'search' },
  { label: 'Explore', icon: 'explore' },
  { label: 'Radio', icon: 'radio' }
]

const activeNav = ref('Home')
const navigationHistory = ref(['Home'])
const historyIndex = ref(0)
const profileMenuOpen = ref(false)

function navigateTo(section) {
  if (!section || activeNav.value === section) return
  navigationHistory.value = navigationHistory.value.slice(0, historyIndex.value + 1)
  navigationHistory.value.push(section)
  historyIndex.value = navigationHistory.value.length - 1
  activeNav.value = section
  profileMenuOpen.value = false
}

function goBack() {
  if (historyIndex.value <= 0) return
  historyIndex.value -= 1
  activeNav.value = navigationHistory.value[historyIndex.value]
}

function goForward() {
  if (historyIndex.value >= navigationHistory.value.length - 1) return
  historyIndex.value += 1
  activeNav.value = navigationHistory.value[historyIndex.value]
}

// AUDIO
const audioEl = ref(null)
const currentTrack = ref(null)
const currentQueue = ref([])

const isPlaying = ref(false)
const shuffleEnabled = ref(false)
const repeatEnabled = ref(false)

const currentTime = ref(0)
const duration = ref(0)
const volume = ref(0.8)

const audioError = ref('')

// SEARCH
const searchQuery = ref('')
const searchResults = ref([])
const searching = ref(false)
const searchError = ref('')

// TRENDING
const trendingTracks = ref([])
const loadingTrending = ref(false)
const trendingError = ref('')

// CATEGORIES
const genreSections = ref([
  {
    name: 'English Hits',
    query: 'English pop',
    tracks: [],
    loading: false
  },
  {
    name: 'Urdu Songs',
    query: 'Urdu',
    tracks: [],
    loading: false
  },
  {
    name: 'Punjabi Hits',
    query: 'Punjabi',
    tracks: [],
    loading: false
  },
  {
    name: 'Pashto Songs',
    query: 'Pashto',
    tracks: [],
    loading: false
  },
  {
    name: 'Naat Sharif',
    query: 'Naat',
    tracks: [],
    loading: false
  }
])

// FAVORITES
const favoriteTracks = ref([])

function isLiked(track) {
  return favoriteTracks.value.some(
    item => item.id === track.id
  )
}

function saveFavorites() {
  try {
    localStorage.setItem(
      'spotwave-favorites',
      JSON.stringify(favoriteTracks.value)
    )
  } catch (error) {
    console.error('Could not save favorites:', error)
  }
}

function toggleLike(track) {
  if (!track) return

  if (isLiked(track)) {
    favoriteTracks.value = favoriteTracks.value.filter(
      item => item.id !== track.id
    )
  } else {
    favoriteTracks.value.push(track)
  }

  saveFavorites()
}

// LOAD TRENDING
async function loadTrending() {
  loadingTrending.value = true
  trendingError.value = ''

  try {
    trendingTracks.value = await getTrendingTracks(12)
 } catch (error) {
  trendingError.value =
    error?.message || 'Unable to load Audius tracks.'

  console.error('SpotWave Trending Error:', error)
} finally {
    loadingTrending.value = false
  }
}

// LOAD CATEGORIES
async function loadCategory(section) {
  section.loading = true

  try {
    section.tracks = await searchTracks(section.query, 12)
  } catch (error) {
    section.tracks = []
    console.error(`Could not load ${section.name}:`, error)
  } finally {
    section.loading = false
  }
}

// LOAD ALL MUSIC
async function loadCatalog() {
  await Promise.all([
    loadTrending(),
    ...genreSections.value.map(loadCategory)
  ])
}

// SEARCH MUSIC
async function searchMusic() {
  if (!searchQuery.value.trim()) {
    searchResults.value = []
    return
  }

  navigateTo('Search')
  searching.value = true
  searchError.value = ''

  try {
    searchResults.value = await searchTracks(
      searchQuery.value.trim(),
      25
    )
 } catch (error) {
  searchError.value =
    error?.message || 'Music search failed.'

  console.error('SpotWave Search Error:', error)
} finally {
    searching.value = false
  }
}

// PLAY SONG
async function playTrack(track, queue = []) {
  if (!track || !track.id) return

  audioError.value = ''
  currentTrack.value = track
  currentQueue.value = queue.length ? queue : [track]
  currentTime.value = 0
  duration.value = 0

  const audio = audioEl.value
  const streamUrl = getStreamUrl(track.id)

  if (!audio || !streamUrl) {
    isPlaying.value = false
    audioError.value = 'Audio player is not ready or the Audius API key is missing.'
    return
  }

  try {
    audio.pause()
    audio.removeAttribute('src')
    audio.src = streamUrl
    audio.volume = volume.value
    audio.load()
    await audio.play()
    isPlaying.value = true
  } catch (error) {
    isPlaying.value = false
    audioError.value = 'This track could not be played. It may be unavailable in the Audius catalog.'
    console.error('Playback error:', error)
  }
}


function normalizeMusicText(value = '') {
  return String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

async function playLastfmTrack(track) {
  if (!track?.name) return

  const artist = track.artist?.name || ''
  audioError.value = `Finding "${track.name}" on Audius...`

  try {
    // Search with artist first, then title alone because catalog metadata
    // is not always formatted exactly like Last.fm metadata.
    const primaryResults = await searchTracks(`${track.name} ${artist}`.trim(), 20)
    let candidates = primaryResults

    if (!candidates.length || !candidates.some(item =>
      normalizeMusicText(item.title) === normalizeMusicText(track.name)
    )) {
      const titleResults = await searchTracks(track.name, 20)
      const seen = new Set(candidates.map(item => item.id))
      candidates = [
        ...candidates,
        ...titleResults.filter(item => !seen.has(item.id))
      ]
    }

    if (!candidates.length) {
      audioError.value = 'This song was not found in the Audius audio catalog.'
      return
    }

    const wantedTitle = normalizeMusicText(track.name)
    const wantedArtist = normalizeMusicText(artist)

    const titleMatches = candidates.filter(item =>
      normalizeMusicText(item.title) === wantedTitle
    )

    let matchedTrack = titleMatches.find(item => {
      const foundArtist = normalizeMusicText(getArtist(item))
      return foundArtist === wantedArtist ||
        (wantedArtist && (foundArtist.includes(wantedArtist) || wantedArtist.includes(foundArtist)))
    })

    // Only accept an exact title match as a fallback; do not play a different song.
    if (!matchedTrack && titleMatches.length === 1) {
      matchedTrack = titleMatches[0]
    }

    if (!matchedTrack) {
      audioError.value = 'No reliable match was found on Audius. Try a Trending track instead.'
      return
    }

    await playTrack(matchedTrack, candidates)
  } catch (error) {
    audioError.value = 'Could not search Audius for this song. Check your connection and try again.'
    console.error('Last.fm to Audius lookup failed:', error)
  }
}


async function startRadio() {
  audioError.value = ''

  try {
    if (!trendingTracks.value.length) {
      await loadTrending()
    }

    if (!trendingTracks.value.length) {
      audioError.value = 'Radio is unavailable because no playable tracks were loaded.'
      return
    }

    const firstTrack = shuffleEnabled.value
      ? trendingTracks.value[Math.floor(Math.random() * trendingTracks.value.length)]
      : trendingTracks.value[0]

    await playTrack(firstTrack, trendingTracks.value)
  } catch (error) {
    audioError.value = 'Unable to start SpotWave Radio.'
    console.error('Radio error:', error)
  }
}

// NEXT SONG
async function playNext() {
  if (!currentTrack.value) return

  const queue = currentQueue.value

  if (!queue.length) return

  let nextIndex = queue.findIndex(
    track => track.id === currentTrack.value.id
  )

  if (shuffleEnabled.value && queue.length > 1) {
    let randomIndex = nextIndex

    while (randomIndex === nextIndex) {
      randomIndex = Math.floor(Math.random() * queue.length)
    }

    nextIndex = randomIndex
  } else {
    nextIndex += 1

    if (nextIndex >= queue.length) {
      if (!repeatEnabled.value) {
        isPlaying.value = false
        return
      }

      nextIndex = 0
    }
  }

  await playTrack(queue[nextIndex], queue)
}

// PREVIOUS SONG
async function playPrevious() {
  const audio = audioEl.value

  if (!audio || !currentTrack.value) return

  if (audio.currentTime > 3) {
    audio.currentTime = 0
    return
  }

  const queue = currentQueue.value

  let index = queue.findIndex(
    track => track.id === currentTrack.value.id
  )

  index = index <= 0 ? queue.length - 1 : index - 1

  if (queue[index]) {
    await playTrack(queue[index], queue)
  }
}

// PLAY / PAUSE
async function togglePlayback() {
  const audio = audioEl.value

  if (!audio || !currentTrack.value) return

  try {
    if (audio.paused) {
      await audio.play()
    } else {
      audio.pause()
    }
  } catch (error) {
    audioError.value = 'Unable to start playback.'
    console.error(error)
  }
}

// AUDIO EVENTS
function updateProgress() {
  if (audioEl.value) {
    currentTime.value = audioEl.value.currentTime
  }
}

function updateDuration() {
  if (audioEl.value) {
    duration.value = audioEl.value.duration || 0
  }
}

function seekAudio(event) {
  if (audioEl.value) {
    audioEl.value.currentTime = Number(event.target.value)
  }
}

function changeVolume() {
  if (audioEl.value) {
    audioEl.value.volume = volume.value
  }
}

function handleEnded() {
  if (repeatEnabled.value && audioEl.value) {
    audioEl.value.currentTime = 0
    audioEl.value.play().catch(error => {
      isPlaying.value = false
      audioError.value = 'Could not replay this track.'
      console.error('Repeat playback error:', error)
    })
    return
  }

  playNext()
}

function handleAudioError() {
  if (currentTrack.value) {
    audioError.value =
      'Audio stream unavailable. Please choose another track.'
    isPlaying.value = false
  }
}

// INITIALIZE
onMounted(async () => {
  try {
    const saved = localStorage.getItem('spotwave-favorites')

    if (saved) {
      favoriteTracks.value = JSON.parse(saved)
    }
  } catch (error) {
    favoriteTracks.value = []
  }

  if (audioEl.value) {
    audioEl.value.volume = volume.value
  }

  await Promise.allSettled([loadCatalog(), loadLastfmCharts()])
})
// LAST.FM GLOBAL CHARTS
const globalTopTracks = ref([])
const popularArtists = ref([])
const loadingLastfm = ref(false)
const lastfmError = ref('')

async function loadLastfmCharts() {
  loadingLastfm.value = true
  lastfmError.value = ''

  try {
    const [tracks, artists] = await Promise.all([
      getGlobalTopTracks(8),
      getGlobalTopArtists(8)
    ])

    globalTopTracks.value = tracks
    popularArtists.value = artists
  } catch (error) {
    lastfmError.value =
      error?.message || 'Unable to load global music charts.'

    console.error('Last.fm Error:', error)
  } finally {
    loadingLastfm.value = false
  }
}
</script>

<style scoped>
.lastfm-card {
  display: block;
  width: 100%;
  color: inherit;
  text-align: left;
}
.spot-page {
  --green: #43e27e;
  --green-light: #65ffa0;
  --border: rgba(105, 205, 133, .16);

  position: relative;
  isolation: isolate;
  height: 100vh;
  min-height: 0 !important;
  padding: 14px;
  box-sizing: border-box;
  overflow: hidden;
  color: #f3f8f4;
  background:
    radial-gradient(ellipse at 65% 0%, #123b25 0%, transparent 38%),
    radial-gradient(ellipse at 5% 100%, #0c2419 0%, transparent 40%),
    #050907;
}

.spot-page button {
  transition: .22s ease;
  -webkit-tap-highlight-color: transparent;
}

.spot-page button:focus-visible {
  outline: 2px solid var(--green);
  outline-offset: 3px;
}

.app-shell {
  display: grid;
  grid-template-columns: 215px minmax(0, 1fr) 260px;
  gap: 12px;
  height: calc(100% - 88px);
  min-height: 0;
}

.panel {
  border: 1px solid var(--border);
  border-radius: 18px;
  background: rgba(13, 23, 17, .9);
}

/* SIDEBAR */

.sidebar {
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 22px 16px;
  overflow-x: hidden;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #315e40 transparent;
}

.sidebar > * {
  flex-shrink: 0;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 35px;
  font-size: 23px;
  font-weight: 800;
  letter-spacing: -1px;
}

.brand-icon {
  display: grid;
  place-items: center;
  width: 39px;
  height: 39px;
  border-radius: 11px;
  background: #143c25;
  color: var(--green);
  font-size: 25px;
}

.green {
  color: var(--green);
}

.nav-label {
  margin: 12px 0;
  color: #728278;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.5px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 13px;
  width: 100%;
  padding: 12px;
  margin-bottom: 5px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: #91a097;
  text-align: left;
  font-size: 13px;
  cursor: pointer;
}

.nav-item .q-icon {
  font-size: 19px;
}

.nav-item:hover {
  color: var(--green-light);
  background: rgba(62, 215, 117, .08);
  padding-left: 16px;
}

.nav-item.active {
  color: var(--green-light);
  background: #173322;
  box-shadow: inset 3px 0 var(--green);
}

.library-heading {
  margin-top: 20px;
}

.playlist-area {
  display: flex;
  flex-direction: column;
  gap: 13px;
  margin-top: 20px;
  padding-bottom: 10px;
}

.playlist-link {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 2px;
  background: transparent;
  border: 0;
  color: #8d9b91;
  text-align: left;
  font-size: 12px;
  cursor: pointer;
}

.playlist-link:hover {
  color: var(--green-light);
  transform: translateX(4px);
}

.playlist-dot {
  width: 7px;
  height: 7px;
  border-radius: 3px;
  background: #397c4d;
}

.premium-card {
  margin-top: auto;
  padding: 15px;
  border: 1px solid #28633c;
  border-radius: 13px;
  background: linear-gradient(140deg, #17452a, #102417);
}

.premium-card .q-icon {
  color: var(--green);
}

.premium-card h4 {
  margin: 8px 0;
  font-size: 14px;
}

.premium-card p {
  color: #a0b3a5;
  font-size: 11px;
  line-height: 1.5;
}

.premium-card button {
  width: 100%;
  padding: 10px;
  border: 0;
  border-radius: 7px;
  background: var(--green);
  color: #07190d;
  font-weight: 800;
  cursor: pointer;
}

/* MAIN */

.main-column {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  border-radius: 18px;
  background: rgba(11, 18, 13, .56);
}

.topbar {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 18px 22px;
}

.history-buttons {
  display: flex;
  gap: 8px;
}

.history-buttons button {
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 50%;
  background: #15271b;
  color: white;
  font-size: 21px;
}

.history-buttons button:hover {
  background: #23442c;
  color: var(--green);
}

.search-input {
  flex: 1;
  min-width: 0;
  max-width: 480px;
}

.search-icon {
  cursor: pointer;
}

.topbar {
  position: relative;
}

.profile-menu {
  position: absolute;
  z-index: 20;
  top: 62px;
  right: 20px;
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 190px;
  padding: 14px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: #14251a;
  box-shadow: 0 14px 35px #0008;
  font-size: 11px;
}

.profile-menu span {
  color: #91a398;
}

.profile-menu button,
.now-refresh {
  border: 0;
  border-radius: 7px;
  background: #23442c;
  color: var(--green-light);
  padding: 7px 10px;
  cursor: pointer;
}

.now-refresh {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  padding: 0;
  background: transparent;
}

.now-refresh:hover {
  background: #43e27e20;
}

.radio-panel {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 22px;
  padding: 20px;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: linear-gradient(120deg, #173b25, #102017);
  color: var(--green);
}

.radio-panel > div {
  flex: 1;
  min-width: 0;
}

.radio-panel h3 {
  margin: 0 0 5px;
  color: #f3f8f4;
  font-size: 15px;
}

.radio-panel p {
  margin: 0;
  color: #a3b5a8;
  font-size: 11px;
}

.explore-card .track-cover {
  background: linear-gradient(140deg, #276b43, #10251a);
}

.history-buttons button:disabled {
  opacity: .35;
  cursor: not-allowed;
}

.profile-button {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  gap: 8px;
  padding: 5px 11px 5px 5px;
  border: 0;
  border-radius: 30px;
  background: #15251a;
  color: white;
  font-size: 12px;
}

.profile-button:hover {
  background: #1b3725;
}

.avatar {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #286b41;
  font-weight: 800;
}

.mobile-nav {
  display: none;
}

.content-scroll {
  flex: 1;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  padding: 5px 22px 28px;
  scrollbar-width: thin;
  scrollbar-color: #315e40 transparent;
}

/* HERO */

.hero-banner {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 220px;
  overflow: hidden;
  padding: 25px 29px;
  border: 1px solid rgba(80, 178, 105, .24);
  border-radius: 17px;
  background:
    radial-gradient(circle at 76% 65%, #205e34 0%, transparent 38%),
    linear-gradient(110deg, #10291a, #09150e 65%, #10251a);
  animation: fadeUp .7s ease both;
}

.hero-content {
  position: relative;
  z-index: 2;
}

.hero-tag,
.section-kicker {
  color: #56e88a;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1.8px;
}

.hero-content h1 {
  margin: 16px 0 10px;
  font-size: clamp(30px, 3.2vw, 45px);
  font-weight: 500;
  line-height: 1.08;
}

.hero-content h1 span,
.section-heading h2 span {
  color: var(--green);
}

.hero-content p {
  color: #a3b5a8;
  font-size: 11px;
  line-height: 1.6;
}

.hero-button {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 17px;
  padding: 11px 17px;
  border: 0;
  border-radius: 8px;
  background: var(--green);
  color: #07190d;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
}

.hero-button:hover {
  background: var(--green-light);
  color: #07190d;
  box-shadow: 0 0 25px #43e27e55;
  transform: translateY(-2px);
}

.hero-art {
  position: absolute;
  top: 0;
  right: 5%;
  display: grid;
  place-items: center;
  width: 40%;
  height: 100%;
}

.hero-circle {
  width: 170px;
  height: 170px;
  border-radius: 50%;
  background: radial-gradient(circle, #43df7a, #15552d 55%, transparent 72%);
  filter: blur(5px);
  animation: glow 4s infinite alternate;
}

.hero-ring {
  position: absolute;
  width: 190px;
  height: 190px;
  border: 1px solid #66ff9780;
  border-radius: 50%;
  animation: ringPulse 4s infinite ease-in-out;
}

.hero-headphones {
  position: absolute;
  font-size: 96px;
  color: #d5ffe1;
  filter: drop-shadow(0 0 18px #39e879);
  animation: float 4s infinite ease-in-out;
}

.sound-bars {
  position: absolute;
  bottom: 21px;
  display: flex;
  gap: 5px;
  align-items: center;
}

.sound-bars span {
  width: 4px;
  height: 12px;
  border-radius: 5px;
  background: var(--green-light);
  animation: equalizer .8s infinite alternate;
}

.sound-bars span:nth-child(3n) {
  animation-delay: .2s;
  height: 24px;
}

.sound-bars span:nth-child(2n) {
  animation-delay: .4s;
  height: 18px;
}

/* MUSIC SECTIONS */

.music-section {
  margin-top: 28px;
}

.section-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 16px;
}

.section-heading h2 {
  margin: 6px 0 0;
  font-size: 21px;
  font-weight: 600;
}

.view-all {
  border: 0;
  background: transparent;
  color: #77d897;
  font-size: 11px;
  cursor: pointer;
}

.view-all:hover {
  color: var(--green-light);
  transform: translateX(3px);
}

.track-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.track-card {
  min-width: 0;
  padding: 9px;
  text-align: left;
  color: white;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: #121e16;
  cursor: pointer;
  animation: fadeUp .5s ease both;
}

.track-card:hover {
  border-color: #4de88888;
  background: #1b3021;
  box-shadow: 0 12px 28px #0005, 0 0 18px #40e17715;
  transform: translateY(-5px);
}

.track-card.selected {
  border-color: var(--green);
}

.track-cover {
  position: relative;
  display: grid;
  place-items: center;
  height: 108px;
  overflow: hidden;
  border-radius: 9px;
  background: linear-gradient(140deg, #276b43, #10251a);
  color: white;
  font-size: 30px;
}

.track-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cover-play {
  position: absolute;
  right: 8px;
  bottom: 8px;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--green);
  color: #061b0e;
  opacity: 0;
  transform: translateY(5px);
  transition: .2s;
}

.track-card:hover .cover-play {
  opacity: 1;
  transform: translateY(0);
}

.track-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
  padding: 10px 2px 3px;
}

.track-info strong {
  overflow: hidden;
  font-size: 11px;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.track-info span {
  overflow: hidden;
  font-size: 10px;
  color: #849489;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 100px;
  color: #91ab98;
  font-size: 12px;
}

.small-loading {
  min-height: 60px;
}

.empty-message,
.error-message {
  padding: 12px 0;
  color: #91a99a;
  font-size: 12px;
}

.error-message,
.audio-error {
  color: #ff9999;
}

/* NOW PLAYING */

.now-playing {
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 20px;
  overflow-y: auto;
}

.now-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #a1b0a5;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.3px;
}

.now-header > div {
  display: flex;
  align-items: center;
  gap: 9px;
}

.live-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--green);
  box-shadow: 0 0 10px var(--green);
  animation: pulse 1.8s infinite;
}

.now-cover {
  position: relative;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  height: 225px;
  margin-top: 25px;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: #14251a;
  font-size: 75px;
}

.now-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.now-cover-label {
  position: absolute;
  left: 14px;
  bottom: 14px;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 3px;
  text-shadow: 0 1px 5px black;
}

.now-track {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin: 18px 0;
}

.now-track h3 {
  margin: 0 0 5px;
  font-size: 15px;
}

.now-track p {
  margin: 0;
  color: #8b9b90;
  font-size: 11px;
}

.heart-button,
.player-heart {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: #91a398;
  font-size: 20px;
  cursor: pointer;
}

.heart-button:hover,
.player-heart:hover {
  color: var(--green-light);
  background: #43e27e20;
  transform: scale(1.1);
}

.heart-button.liked,
.player-heart.liked {
  color: var(--green);
}

.empty-now {
  display: grid;
  justify-items: center;
  gap: 8px;
  margin: auto 0;
  color: #5ca875;
  text-align: center;
}

.empty-now h3 {
  margin: 0;
  color: white;
  font-size: 16px;
}

.empty-now p {
  color: #91a398;
  font-size: 11px;
}

.lyrics-card {
  padding: 16px;
  border: 1px solid #294f32;
  border-radius: 12px;
  background: linear-gradient(130deg, #183923, #102319);
}

.lyrics-card > span {
  color: #57dd86;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1px;
}

.lyrics-card h4 {
  margin: 12px 0 5px;
  font-size: 14px;
}

.lyrics-card p {
  margin: 0;
  color: #91a398;
  font-size: 10px;
  line-height: 1.5;
}

.equalizer-card {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: auto;
  padding: 20px 0 5px;
  color: var(--green);
}

.equalizer-card div {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.equalizer-card strong {
  color: white;
  font-size: 11px;
}

.equalizer-card span {
  color: #819489;
  font-size: 10px;
}

/* BOTTOM PLAYER */

.player-bar {
  position: absolute;
  z-index: 5;
  right: 14px;
  bottom: 14px;
  left: 14px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(240px, 1.3fr) minmax(0, 1fr);
  align-items: center;
  height: 76px;
  padding: 0 20px;
  border: 1px solid #25402d;
  border-radius: 16px;
  background: rgba(12, 24, 16, .97);
  backdrop-filter: blur(18px);
}

.player-song {
  display: flex;
  align-items: center;
  min-width: 0;
  gap: 10px;
}

.player-cover {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 43px;
  height: 43px;
  overflow: hidden;
  border-radius: 9px;
  background: #163b24;
  font-size: 22px;
}

.player-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.player-track-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 5px;
}

.player-track-info strong,
.player-track-info span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.player-track-info strong {
  font-size: 11px;
}

.player-track-info span {
  color: #83958a;
  font-size: 10px;
}

.player-controls {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.control-buttons {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
}

.control-buttons button {
  display: grid;
  place-items: center;
  width: 33px;
  height: 33px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: #a4b8aa;
  font-size: 19px;
  cursor: pointer;
}

.control-buttons button:disabled {
  opacity: .35;
  cursor: not-allowed;
}

.control-buttons .control-button:not(:disabled):hover {
  color: var(--green-light);
  background: #43e27e18;
  box-shadow: 0 0 13px #43e27e20;
  transform: translateY(-2px);
}

.control-buttons .control-button.toggled {
  color: var(--green);
}

.control-buttons .main-play {
  width: 43px;
  height: 43px;
  background: var(--green);
  color: #07190d;
  font-size: 23px;
  box-shadow: 0 0 18px #43e27e33;
}

.control-buttons .main-play:hover:not(:disabled) {
  background: var(--green-light);
  color: #07190d;
  box-shadow: 0 0 25px #43e27e70;
  transform: scale(1.09);
}

.progress-row {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 88%;
  color: #839489;
  font-size: 9px;
}

.progress-input,
.volume-input {
  height: 4px;
  margin: 0;
  accent-color: var(--green);
  cursor: pointer;
}

.progress-input {
  flex: 1;
  min-width: 0;
}

.volume-input {
  width: 85px;
}

.audio-error {
  margin: 0;
  font-size: 9px;
}

.player-volume {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  color: #9aaa9f;
}

/* ANIMATIONS */

@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes ringPulse {
  0%, 100% {
    transform: scale(1);
    opacity: .65;
  }
  50% {
    transform: scale(1.045);
    opacity: 1;
  }
}

@keyframes glow {
  from { opacity: .55; }
  to { opacity: .95; }
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}

@keyframes equalizer {
  from { transform: scaleY(.4); }
  to { transform: scaleY(1.2); }
}

@keyframes pulse {
  50% { box-shadow: 0 0 14px var(--green); }
}

/* TABLET */

@media (max-width: 1150px) {
  .app-shell {
    grid-template-columns: 190px minmax(0, 1fr);
  }

  .now-playing {
    display: none;
  }

  .track-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .player-bar {
    grid-template-columns: minmax(0, 1fr) minmax(220px, 1fr);
  }

  .player-volume {
    display: none;
  }
}

/* SMALL DESKTOP / TABLET */

@media (max-width: 850px) {
  .app-shell {
    grid-template-columns: 165px minmax(0, 1fr);
  }

  .sidebar {
    padding: 17px 11px;
  }

  .brand {
    font-size: 20px;
  }

  .content-scroll {
    padding-left: 15px;
    padding-right: 15px;
  }
}

/* MOBILE */

@media (max-width: 750px) {
  .spot-page {
    padding: 8px;
  }

  .app-shell {
    height: calc(100% - 78px);
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
  }

  .sidebar,
  .now-playing {
    display: none;
  }

  .main-column {
    border-radius: 13px;
  }

  .topbar {
    flex-wrap: wrap;
    gap: 9px;
    padding: 12px;
  }

  .mobile-nav {
    display: flex;
    justify-content: space-around;
    gap: 4px;
    margin: 0 12px 6px;
    padding: 7px;
    border: 1px solid var(--border);
    border-radius: 12px;
    background: #112116;
  }

  .mobile-nav button {
    display: flex;
    flex: 1;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 7px 2px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: #8da293;
    font-size: 9px;
  }

  .mobile-nav button.active {
    background: #43e27e20;
    color: var(--green-light);
  }

  .mobile-nav button .q-icon {
    font-size: 19px;
  }

  .content-scroll {
    padding: 5px 13px 22px;
  }

  .hero-banner {
    min-height: 175px;
    padding: 17px;
  }

  .hero-content h1 {
    font-size: clamp(27px, 6vw, 36px);
  }

  .hero-content p {
    max-width: 230px;
    font-size: 10px;
  }

  .hero-art {
    right: -12%;
    opacity: .45;
  }

  .hero-ring {
    width: 145px;
    height: 145px;
  }

  .hero-circle {
    width: 130px;
    height: 130px;
  }

  .hero-headphones {
    font-size: 70px;
  }

  .track-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 9px;
  }

  .track-cover {
    height: 95px;
  }

  .player-bar {
    right: 8px;
    bottom: 8px;
    left: 8px;
    height: 64px;
    grid-template-columns: minmax(0, 1fr) auto;
    padding: 0 10px;
  }

  .player-controls {
    gap: 0;
  }

  .control-buttons {
    gap: 5px;
  }

  .control-buttons button {
    width: 29px;
    height: 29px;
  }

  .control-buttons .main-play {
    width: 37px;
    height: 37px;
  }

  .progress-row,
  .player-volume {
    display: none;
  }
}

@media (max-width: 540px) {
  .history-buttons {
    display: none;
  }

  .profile-button {
    order: 1;
    margin-left: auto;
  }

  .profile-button span {
    display: none;
  }

  .search-input {
    order: 2;
    flex: 1 1 100%;
    max-width: none;
  }

  .hero-art {
    opacity: .3;
  }

  .section-heading h2 {
    font-size: 18px;
  }

  .track-card {
    padding: 7px;
  }

  .track-cover {
    height: 85px;
  }

  .track-info strong {
    font-size: 10px;
  }

  .track-info span {
    font-size: 9px;
  }

  .player-track-info strong,
  .player-track-info span {
    max-width: 105px;
  }
}

/* REDUCED MOTION */

@media (prefers-reduced-motion: reduce) {
  .spot-page *,
  .spot-page *::before,
  .spot-page *::after {
    animation: none !important;
    transition: none !important;
  }
}
</style>
