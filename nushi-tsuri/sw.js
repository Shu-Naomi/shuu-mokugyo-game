// Keep this release suffix, the HUD badge, and the index.html registration in sync.
const CACHE_NAME = "nushi-tsuri-v252-aquarium-turns-252-173";

importScripts("./village-precache-252-173.js");
const CORE_ASSETS = [
  ...self.SHU_VILLAGE_PRECACHE,
  "./assets/studio-shu.webp",
  "./assets/dan-lane-obstacles-252-104.webp",
  "./assets/mandy-cat.png",
  "./assets/living-fish-252-171/fish-01.webp",
  "./assets/living-fish-252-171/fish-02.webp",
  "./assets/living-fish-252-171/fish-03.webp",
  "./assets/living-fish-252-171/fish-04.webp",
  "./assets/living-fish-252-171/fish-05.webp",
  "./assets/living-fish-252-171/fish-06.webp",
  "./assets/living-fish-252-171/fish-07.webp",
  "./assets/living-fish-252-171/fish-08.webp",
  "./assets/living-fish-252-171/fish-09.webp",
  "./assets/living-fish-252-171/fish-10.webp",
  "./assets/living-fish-252-171/fish-11.webp",
  "./assets/living-fish-252-171/fish-12.webp",
  "./assets/living-fish-252-171/fish-13.webp",
  "./assets/living-fish-252-171/fish-14.webp",
  "./assets/living-fish-252-171/fish-15.webp",
  "./assets/living-fish-252-171/fish-16.webp",
  "./assets/living-fish-252-171/fish-17.webp",
  "./assets/living-fish-252-171/fish-18.webp",
  "./assets/living-fish-252-171/fish-19.webp",
  "./assets/living-fish-252-171/fish-20.webp",
  "./assets/living-fish-252-171/fish-21.webp",
  "./assets/living-fish-252-171/fish-23.webp",
  "./assets/living-fish-252-171/fish-24.webp",
  "./assets/living-fish-252-171/fish-26.webp",
  "./assets/living-fish-252-171/fish-27.webp",
  "./assets/living-fish-252-171/fish-28.webp",
  "./assets/living-fish-252-172/fish-22.webp",
  "./assets/living-fish-252-172/fish-25.webp",
  "./assets/living-fish-252-172/fish-29.webp",
  "./assets/living-fish-252-172/fish-30.webp",
  "./assets/living-fish-252-172/fish-31.webp",
  "./assets/living-fish-252-172/fish-32.webp",
  "./assets/fish-nishikigoi.png",
  "./assets/fish-mejina.png",
  "./assets/fish-hoshikagami.png",
  "./assets/fish-tenagaebi-v252-164.png",
  "./assets/fish-zarigani-v252-164.png",
  "./assets/fish-aouo.png",
  "./assets/fish-katsuo-252-108.webp",
  "./assets/fish-suma-252-108.webp",
  "./assets/fish-kihada-252-108.webp",
  "./assets/fish-binnaga-252-108.webp",
  "./assets/fish-aosame-252-168.webp",
  "./assets/fish-yoshikirizame-252-166.webp",
  "./assets/fish-shiira-252-108.webp",
  "./assets/fish-oomejirozame-252-111.webp",
  "./assets/fish-oomejirozame-orange-252-111.webp",
  "./assets/fish-akame-252-111.webp",
  "./assets/fish-harisenbon-252-111.webp",
  "./assets/fish-kanehira-252-112.webp",
  "./assets/fish-hasu-252-112.webp",
  "./assets/fish-biwamasu-252-112.webp",
  "./assets/fish-biwakoounamazu-252-112.webp",
  "./assets/fish-tobiuo-252-112.webp",
  "./assets/fish-tachiuo-252-112.webp",
  "./assets/fish-minokasago-252-112.webp",
  "./assets/fish-matsukasauo-252-112.webp",
  "./assets/fish-hoojirozame-252-125.webp",
  "./assets/fish-hanagoromo-252-172.png",
  "./assets/fish-hariyo-252-172.png",
  "./assets/fish-hotokedojo-252-172.png",
  "./assets/fish-inahomori-252-172.png",
  "./assets/fish-itachizame-252-172.png",
  "./assets/fish-kawabatamoroko-252-172.png",
  "./assets/fish-mitsukurizame-252-172.png",
  "./assets/fish-nattereri-252-172.png",
  "./assets/fish-nekozame-252-172.png",
  "./assets/fish-torafuzame-252-172.png",
  "./assets/fish-tsukibai-252-172.png",
  "./assets/fish-onagazame-252-169.webp",
  "./assets/fish-shumokuzame-252-116.webp",
  "./assets/fish-nishiondenzame-252-116.webp",
  "./assets/fish-sougyo.png",
  "./assets/fish-maanago.png",
  "./assets/fish-gonzui.png",
  "./assets/fish-itou.png",
  "./assets/fish-kijihata.png",
  "./assets/fish-umazurahagi.png",
  "./assets/fish-akaza.png",
  "./assets/fish-kokuchibasu.png",
  "./assets/fish-juzukakehaze.png",
  "./assets/shiokakure.svg",
  "./assets/shiokakure-fight.png",
  "./assets/shiokakure-catch.png?v=252-80",
  "./assets/fish-laketrout.png",
  "./assets/fish-browntrout.png",
  "./assets/fish-takabe-v252-56.png",
  "./assets/fish-kuromejina-v252-56.png",
  "./assets/fish-houraihimeji-v252-56.png",
  "./outdoor-light-252-142.js?v=252-142",
  "./assets/rural-bridge-shadow-repair.png",
  "./rural-canals-252-127.js?v=252-127",
  "./assets/rural-canals-v252-48.webp",
  "./assets/rural-canal-cast-v252-48.webp",
  "./assets/rural-backwater-cast-v252-48.webp",
  "./assets/fish-donko-v252-47.png",
  "./assets/opening-storybook-diary-v1.webp",
  "./assets/opening-storybook-diary-turn-v1.webp",
  "./assets/opening-storybook-diary-settled-v1.webp",
  "./assets/opening-storybook-diary-researcher-v1.webp",
  "./assets/opening-storybook-diary-wish-v1.webp",
  "./assets/opening-storybook-boy-call-v2.webp",
  "./assets/opening-storybook-boy-refusal-v2.webp",
  "./assets/opening-storybook-boy-nose-v2.webp",
  "./assets/opening-storybook-boy-threshold-v1.webp",
  "./assets/opening-storybook-girl-call-v2.webp",
  "./assets/opening-storybook-girl-refusal-v2.webp",
  "./assets/opening-storybook-girl-nose-v2.webp",
  "./assets/opening-storybook-girl-threshold-v1.webp",
  "./assets/opening-storybook-boy-cling-shuu-v1.webp",
  "./assets/opening-storybook-boy-cling-riku-v1.webp",
  "./assets/opening-storybook-boy-cling-grey-v1.webp",
  "./assets/opening-storybook-girl-cling-shuu-v1.webp",
  "./assets/opening-storybook-girl-cling-riku-v1.webp",
  "./assets/opening-storybook-girl-cling-grey-v1.webp",

  "./timed-rest.js?v=252-32",
  "./timed-rest.css?v=252-43",
  "./assets/player-girl-front-walk-v252-8.png",
  "./assets/village-fishmarket-v252-8.png",
  "./lake-research-252-153.js?v=252-153",
  "./lake-research.css?v=252-6",
  "./journey-252-156.js?v=252-156",
  "./village-guide.js?v=252-138",
  "./village-guide.css?v=252-5",
  "./title-flow.js?v=252-1",
  "./title-flow.css?v=252-1",
  "./aquarium-mutations-252-172.js?v=252-172",
  "./assets/aquarium-funa-gold-v251-8.png",
  "./assets/aquarium-koi-gold-v252-9.png",
  "./assets/aquarium-namazu-albino-v252-12.png",
  "./assets/aquarium-medaka-gold-v252-13.png",
  "./assets/aquarium-unagi-albino-v252-14.png",
  "./assets/aquarium-dojo-albino-v252-15.png",
  "./assets/aquarium-madai-blue-v252-21.png",
  "./assets/aquarium-kamatsuka-albino-v252-22.png",
  "./assets/aquarium-raigyo-albino-v252-23.png",
  "./assets/aquarium-tanago-gold-v252-24.png",
  "./assets/village-sam-v251-3.png",
  "./assets/village-inn-v251-4.png",
  "./offshore-island-252-127.js?v=252-127",
  "./offshore-island.css?v=252-71",
  "./assets/offshore-world-v252-18.png",
  "./assets/offshore-ferry-v251.png",
  "./assets/fish-shimaaji-v251.png",
  "./assets/fish-ishigakidai-v251.png",
  "./assets/fish-akahata-v251.png",
  "./assets/fish-hiramasa-252-167.webp",
  "./assets/fish-kanpachi-252-167.webp",
  "./assets/aquarium-buri-mojako-v249.png",
  "./assets/aquarium-buri-young-v249.png",
  "./assets/fish-kawayoshinobori-v248.png",
  "./assets/fish-utsubo-v250.png",
  "./assets/fish-buri-252-167.webp",
  "./assets/player-boy-cast-front-v247.png",
  "./assets/player-girl-cast-front-v247.png",
  "./assets/fish-oyanirami-v247.png",
  "./assets/fish-akakamasu-v247.png",
  "./assets/fish-ishidai-v247.png",
  "./assets/fight-ishidai-turn-252-102.webp",
  "./assets/fight-aji-front-252-103.webp",

  "./assets/fish-gigi-v241.png",
  "./assets/fish-bluegill-v246.png",
  "./assets/fish-aburahaya-v246.png",
  "./assets/fish-magochi-v246.png",
  "./field-guide-252-171.js?v=252-171",
  "./field-guide.css?v=248-2",
  "./village-figures-252-171.js?v=252-171",
  "./world-life-252-171.js?v=252-171",
  "./fish-additions-252-172.js?v=252-172",
  "./assets/fish-kawamutsu-v238.png",
  "./assets/fish-herabuna-v238.png",
  "./assets/fish-himemasu-v238.png",
  "./assets/fish-mahaze-v238.png",
  "./assets/fish-sayori-v238.png",
  "./assets/fish-masaba-v238.png",
  "./assets/settlement-buildings-sam-signs.png",
  "./assets/village-residents-v238.png",

  "./compact-ui-252-148.js?v=252-148",
  "./assets/trail-boots-252-108.svg",
  "./assets/fast-travel-map-252-108.svg",
  "./journal-equipment-252-117.css?v=252-117",
  "./journal-equipment-252-148.js?v=252-148",
  "./journal-dex-252-139.css?v=252-139",
  "./journal-dex-252-139.js?v=252-139",
  "./journal-aquarium-252-122.css?v=252-122",
  "./journal-aquarium-252-117.js?v=252-117",
  "./compact-ui.css?v=252-64",
  "./journal-252-120.css?v=252-120",
  "./journal-icons-252-117.js?v=252-117",
  "./journal-shop-252-119.js?v=252-119",
  "./catch-memories-252-148.js?v=252-148",
  "./catch-memories.css?v=229-1",
  "./assets/wetland-cast-v227.png",
  "./assets/wetland-world-v227.png",
  "./assets/wetland-trail-edges-252-115.webp",
  "./assets/fish-tanago-v227.png",
  "./assets/fish-motsugo-v227.png",
  "./assets/fish-medaka-v227.png",
  "./assets/fish-kamatsuka-v227.png",
  "./assets/fish-nigoi-v227.png",
  "./assets/fish-raigyo-v227.png",

  "./assets/fish-ugui-v221.png",
  "./assets/fish-oikawa-v221.png",
  "./assets/fish-kawahagi-v221.png",
  "./assets/fish-wakasagi-v220.png",
  "./assets/fish-dojo-v220.png",
  "./assets/fish-isaki-v220.png",
  "./assets/aquarium-isaki-adult-v230.png",
  "./player-options.js?v=251-9",
  "./player-options.css?v=251-9",
  "./cast-tackle.css?v=252-59",
  "./assets/fish-iwana-v219.png",
  "./assets/fish-amago-v219.png",
  "./assets/fish-kajika-v219.png",
  "./assets/mountain-cast-v219.png",
  "./ui-feedback.js?v=187-1",
  "./event-ceremony.js?v=186-1",
  "./event-ceremony.css?v=186-1",

  "./fortune-capsules.js?v=187-1",
  "./fortune-capsules.css?v=185-1",
  "./",
  "./index.html",
  "./item-categories.css?v=217-1",
  "./pet-life-252-172.js?v=252-172",
  "./pet-notebook.js?v=252-27",
  "./pet-life-ui-252-171.js?v=252-171",
  "./field-water-252-156.js?v=252-156",
  "./stream-foam-252-130.js?v=252-130",
  "./fishing-water-252-156.js?v=252-156",
  "./shu-companion-252-171.js?v=252-171",
  "./fish-tells-252-171.js?v=252-171",
  "./catch-reward-252-128.js?v=252-128",
  "./town-rewards-252-128.js?v=252-128",
  "./assets/aquarium-interior-v214.webp",
  "./assets/aquarium-fresh-v252-25.webp",
  "./assets/aquarium-salt-v252-25.webp",
  "./tackle-balance-252-172.js?v=252-172",
  "./fishing-duel-252-172.js?v=252-172",
  "./fishing-duel.css?v=252-82",
  "./underwater-camera.js?v=246-1",
  "./nushi-presentation-252-114.js?v=252-114",
  "./assets/nushi-open-water-v245.webp",
  "./coast-voyage-252-127.js?v=252-127",
  "./mountain-region-252-156.js?v=252-156",
  "./assets/hoshimi-bridge-upstream-252-107.webp",
  "./assets/hoshimi-bridge-downstream-252-107.webp",
  "./regional-nushi-252-172.js?v=252-172",
  "./lake-story-252-101.js?v=252-101",
  "./lake-intro.js?v=252-138",
  "./lake-intro.css?v=252-44",
  "./lake-story.css?v=206-1",
  "./save-slots.js?v=252-1",
  "./save-slots.css?v=207-1",
  "./nushi-atlas.js?v=202-1",
  "./fish-correspondence-252-103.js?v=252-103",
  "./fish-anatomy-252-172.js?v=252-172",
  "./fish-materials-252-172.js?v=252-172",
  "./fish-body-252-173.js?v=252-173",
  "./fish-art-252-173.js?v=252-173",
  "./rod-species-252-172.js?v=252-172",
  "./rod-water-252-154.js?v=252-154",
  "./rod-duel-252-172.js?v=252-172",
  "./rod-panel-252-154.js?v=252-154",
  "./rod-cutin-252-154.js?v=252-154",
  "./rod-sound-252-154.js?v=252-154",
  "./white-shark-252-148.js?v=252-148",
  "./assets/kurouzu-strike-252-148.webp",
  "./river-motion-252-124.js?v=252-124",
  "./river-fish-252-173.js?v=252-173",
  "./assets/fish-suzuki-v216.png",
  "./assets/fish-kurodai-v216.png",
  "./assets/fish-moroko-v215.png",
  "./assets/fish-ayu-v215.png",
  "./assets/fish-lake-v208.png",
  "./assets/fish-stream-v208.png",
  "./assets/fish-swimmers-v208.png",
  "./assets/fish-reef-v208.png",
  "./assets/fish-coastal-v208.png",
  "./assets/fish-legendary-v208.png",

  "./assets/mountain-world-v252-31.png",
  "./assets/pass-pond-collision-252-105.png",
  "./assets/valley-hillside-v2.png",
  "./assets/pass-pond-v252-51.png",
  "./assets/pass-marsh-v252-50.webp",
  "./assets/marsh-bridge-north.webp",
  "./assets/marsh-bridge-south.webp",
  "./assets/cave-lake-v202.png",
  "./assets/stream-nushi-v202.png",
  "./assets/coast-nushi-v202.png",
  "./assets/cave-nushi-v202.png",
  "./assets/star-nushi-v202.png",
  "./assets/coast-rowboat-v226.png",
  "./assets/coast-tarai-v224.png",
  "./assets/coast-world-v197.webp",
  "./assets/fish-shirogisu-v198.webp",
  "./assets/fish-ainame-v198.webp",
  "./assets/fish-madai-v198.webp",
  "./assets/coast-canoe-v197.webp",
  "./assets/coast-canoe-stroke-v197.webp",
  "./assets/coast-boat-v196.png",
  "./tackle-art-252-156.js?v=252-156",
  "./item-art.js?v=252-28",
  "./item-object-art.js?v=252-28",
  "./ui-pixel-art.js?v=252-28",
  "./ui-extra-art.js?v=252-28",
  "./assets/ui-lantern-v252-28.svg",
  "./assets/ui-paw-v252-28.svg",
  "./assets/ui-heart-v252-28.svg",
  "./aquarium-life-252-173.js?v=252-173",
  "./fish-motion-252-173.js?v=252-173",
  "./assets/audio/fish-feed-v183.wav",
  "./pet-life.css?v=252-84",
  "./rival-anglers-252-154.js?v=252-154",
  "./assets/audio/dog-friendly-whine-v183.wav",
  "./tournament-npcs.js?v=252-55",
  "./tournament-252-156.js?v=252-156",
  "./assets/sam-sprites-v199.webp",
  "./assets/sam-front.png",
  "./assets/rival-anglers-v179.png",
  "./assets/rival-dogs-v179.png",
  "./assets/tournament-villagers-v175.png",
  "./music-tracks.js?v=205-1",
  "./soundscape.js?v=186-1",
  "./soundscape-252-153.js?v=252-153",
  "./assets/audio/music-v204/map-spring.mp3",
  "./assets/audio/music-v204/map-summer.mp3",
  "./assets/audio/music-v204/map-autumn.mp3",
  "./assets/audio/music-v204/map-winter.mp3",
  "./assets/audio/music-v204/home.mp3",
  "./assets/audio/music-v204/sam.mp3",
  "./assets/audio/music-v204/shrine.mp3",
  "./assets/audio/music-v204/inn.mp3",
  "./assets/audio/music-v204/yaoya.mp3",
  "./assets/audio/music-v204/diner.mp3",
  "./assets/audio/music-v204/fish-market.mp3",
  "./assets/audio/music-v204/boats.mp3",
  "./assets/audio/music-v204/tournament-lake.mp3",
  "./assets/audio/music-v205/tournament-masters.mp3",
  "./assets/audio/music-v252-148/rod-normal.mp3",
  "./assets/audio/music-v252-148/rod-nushi.mp3",
  "./assets/audio/music-v252-148/rod-kurouzu.mp3",
  "./assets/audio/music-v252-148/rod-shark.mp3",
  "./assets/audio/music-v252-148/rod-white-shark.mp3",
  "./assets/audio/music-v204/contest-pet.mp3",
  "./assets/audio/music-v204/contest-fish.mp3",

  "./assets/audio/music-v170/harbor-birds.mp3",
  "./assets/audio/music-v170/lake-birds.mp3",
  "./weather.js?v=169-1",
  "./pixel-world.js?v=165-1",
  "./pixel-cast.js?v=247-1",
  "./pixel-scenes.css?v=240-1",
  "./scene-layers.js?v=252-55",
  "./scene-layers-252-132.js?v=252-132",
  "./assets/cast-coast-sand-v198.webp",
  "./assets/cast-coast-reef-v198.webp",
  "./assets/cast-offshore-east-252-132.webp",
  "./assets/cast-offshore-west-252-132.webp",
  "./assets/cast-offshore-cove-252-132.webp",
  "./assets/cast-highPond-252-132.webp",
  "./assets/cast-highMarsh-252-132.webp",
  "./layered-scenery.js?v=252-55",
  "./layered-scenery-252-173.js?v=252-173",
  "./scenery-worker.js?v=252-55",
  "./scenery-worker-252-173.js?v=252-173",
  "./assets/village-world-v252-55.png",
  "./assets/village-world-v252-55-facilities.png",
  "./assets/village-world-v252-55-riao.png",
  "./assets/village-world-v252-55-riao-clear.png",
  "./assets/village-underlay-v252-55-riao.png",
  "./assets/village-underlay-v252-55.png",
  "./assets/terrain-world-v54.png",
  "./assets/layered-v163/world-underlay.png",
  "./assets/player-home-exterior-v160.webp",
  "./assets/layered-v163/home-exterior-underlay.png",
  "./assets/player-home-interior-v160.webp",
  "./assets/layered-v163/home-interior-underlay.png",
  "./assets/interior-sam-shop-v55.png",
  "./assets/layered-v163/fishing-inn-master.png",
  "./assets/interior-yaoya-v55.png",
  "./assets/interior-minato-diner-v55.png",
  "./assets/interior-star-shrine-v55.png",
  "./assets/interior-fish-market-v55.png",
  "./assets/cast-lake-morning-v77.jpg",
  "./assets/cast-lake-day-soft-v77.jpg",
  "./assets/cast-lake-evening-v77.jpg",
  "./assets/cast-lake-night-v77.jpg",
  "./assets/cast-river-morning-v77.jpg",
  "./assets/cast-river-day-soft-v77.jpg",
  "./assets/cast-river-evening-v77.jpg",
  "./assets/cast-river-night-v77.jpg",
  "./assets/cast-sea-beach-morning-v76.jpg",
  "./assets/cast-sea-beach-day-soft-v76.jpg",
  "./assets/cast-sea-beach-evening-v76.jpg",
  "./assets/cast-sea-beach-night-v76.jpg",
  "./assets/cast-sea-harbor-morning-v76.jpg",
  "./assets/cast-sea-harbor-day-soft-v76.jpg",
  "./assets/cast-sea-harbor-evening-v76.jpg",
  "./assets/cast-sea-harbor-night-v76.jpg",
  "./assets/cast-sam-pond-morning-v78.jpg",
  "./assets/cast-sam-pond-day-soft-v78.jpg",
  "./assets/cast-sam-pond-evening-v78.jpg",
  "./assets/cast-sam-pond-night-v78.jpg",
  "./assets/underwater-lake-shallow-v64.jpg",
  "./assets/underwater-lake-mid-v64.jpg",
  "./assets/underwater-lake-deep-v64.jpg",
  "./assets/underwater-river-shallow-v64.jpg",
  "./assets/underwater-river-mid-v64.jpg",
  "./assets/underwater-river-deep-v64.jpg",
  "./assets/underwater-sea-shallow-v65.jpg",
  "./assets/underwater-sea-mid-v65.jpg",
  "./assets/underwater-sea-deep-v65.jpg",
  "./assets/underwater-sea-sand-flatfish-v97.jpg",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./assets/rod-display-atlas-v82-10.png",
  "./assets/player-boy-cast-atlas-v168.webp",
  "./assets/player-girl-cast-atlas-v168.webp",
  "./assets/player-boy-cast-v73.png",
  "./assets/player-girl-cast-v73.png",
  "./assets/shuu-walk.png?v=12",
  "./assets/riku-walk.png?v=12",
  "./assets/grey-walk.png?v=12",
  // Inline player styles and the rest/story scenes also load these files
  // on first use. The two dog URLs point to the same verified bytes.
  "./assets/dog-idles.png?v=12",
  "./assets/dog-idles.png",
  "./assets/player-boy-sit.png?v=16",
  "./assets/player-girl-sit.png?v=16",
  "./assets/player-boy-pet-v18.svg",
  "./assets/player-girl-pet-v18.svg",
  "./assets/player-boy-cast-motion-v82-3.png",
  "./assets/player-girl-cast-motion-v82-3.png",
  "./assets/rod-held-boy-atlas-v82-12.png",
  "./assets/rod-held-girl-atlas-v82-12.png",
  "./assets/field-props-v44.png",
  "./assets/interior-fishing-inn-v55.png",
  "./assets/mountain-world-v201.png",
  "./assets/fish-moroko-v125.png",
  "./assets/fish-shirogisu-v194.svg",
  "./assets/fish-shirogisu-turn-v194.svg",
  "./assets/fish-shirogisu-mouth-v194.svg",
  "./assets/fish-ainame-v194.svg",
  "./assets/fish-ainame-turn-v194.svg",
  "./assets/fish-ainame-mouth-v194.svg",
  "./assets/fish-madai-v194.svg",
  "./assets/fish-madai-turn-v194.svg",
  "./assets/fish-madai-mouth-v194.svg",
  "./assets/fish-shirogisu-v196.png",
  "./assets/fish-shirogisu-turn-v196.png",
  "./assets/fish-shirogisu-mouth-v196.png",
  "./assets/fish-ainame-v196.png",
  "./assets/fish-ainame-turn-v196.png",
  "./assets/fish-ainame-mouth-v196.png",
  "./assets/fish-madai-v196.png",
  "./assets/fish-madai-turn-v196.png",
  "./assets/fish-madai-mouth-v196.png",
  "./assets/fish-funa-v124.png",
  "./assets/fish-koi-v114.png",
  "./assets/fish-namazu-v115.png",
  "./assets/fish-nushi-v31.png",
  "./assets/fish-aji-v68.png",
  "./assets/fish-kasago-v57.png",
  "./assets/fish-kasago-catch-v58.png",
  "./assets/fish-moroko-mouth-part-v125.png",
  "./assets/fish-moroko-mouth-open-v125.png",
  "./assets/fish-moroko-turn-v70.png",
  "./assets/fish-aji-mouth-v68.png",
  "./assets/fish-aji-turn-v70.png",
  "./assets/fish-ayu-v95.png",
  "./assets/fish-ayu-mouth-v95.png",
  "./assets/fish-ayu-turn-v95.png",
  "./assets/fish-yamame-v100.png",
  "./assets/fish-yamame-mouth-v100.png",
  "./assets/fish-yamame-turn-v100.png",
  "./assets/fish-nijimasu-v147.png",
  "./assets/fish-nijimasu-mouth-v147.png",
  "./assets/fish-nijimasu-turn-v147.png",
  "./assets/fish-namazu-v96.png",
  "./assets/fish-namazu-mouth-open-v123.png",
  "./assets/fish-namazu-turn-v96.png",
  "./assets/fish-unagi-v102.png",
  "./assets/fish-unagi-mouth-v102.png",
  "./assets/fish-unagi-turn-v102.png",
  "./assets/fish-bass-v98.png",
  "./assets/fish-bass-mouth-v98.png",
  "./assets/fish-bass-turn-v98.png",
  "./assets/fish-kurodai-v99.png",
  "./assets/fish-kurodai-mouth-v99.png",
  "./assets/fish-kurodai-turn-v99.png",
  "./assets/fish-hirame-v97.png",
  "./assets/fish-hirame-ground-v97-1.png",
  "./assets/fish-hirame-mouth-v97.png",
  "./assets/fish-hirame-turn-v97.png",
  "./assets/fish-funa-mouth-part-v124.png",
  "./assets/fish-funa-mouth-open-v124.png",
  "./assets/fish-funa-turn-v70.png",
  "./assets/fish-koi-mouth-part-v130.png",
  "./assets/fish-koi-mouth-open-v130.png",
  "./assets/fish-koi-turn-v70.png",
  "./assets/fish-kasago-mouth-v68.png",
  "./assets/fish-kasago-turn-v70.png",
  "./assets/fish-suzuki-v93.png",
  "./assets/fish-suzuki-mouth-v93.png",
  "./assets/fish-suzuki-turn-v93.png",
  "./assets/fish-bora-v137.png",
  "./assets/fish-bora-mouth-part-v137.png",
  "./assets/fish-bora-mouth-open-v137.png",
  "./assets/fish-bora-turn-v137.png",
  "./assets/mebaru-v144/swim-00.png",
  "./assets/mebaru-v144/swim-01.png",
  "./assets/mebaru-v144/swim-02.png",
  "./assets/mebaru-v144/swim-03.png",
  "./assets/mebaru-v144/swim-04.png",
  "./assets/mebaru-v144/swim-05.png",
  "./assets/mebaru-v144/swim-06.png",
  "./assets/mebaru-v144/swim-07.png",
  "./assets/mebaru-v144/swim-08.png",
  "./assets/mebaru-v144/swim-09.png",
  "./assets/mebaru-v144/swim-10.png",
  "./assets/mebaru-v144/swim-11.png",
  "./assets/mebaru-v144/mouth-part-00.png",
  "./assets/mebaru-v144/mouth-part-01.png",
  "./assets/mebaru-v144/mouth-part-02.png",
  "./assets/mebaru-v144/mouth-part-03.png",
  "./assets/mebaru-v144/mouth-part-04.png",
  "./assets/mebaru-v144/mouth-part-05.png",
  "./assets/mebaru-v144/mouth-part-06.png",
  "./assets/mebaru-v144/mouth-part-07.png",
  "./assets/mebaru-v144/mouth-part-08.png",
  "./assets/mebaru-v144/mouth-part-09.png",
  "./assets/mebaru-v144/mouth-part-10.png",
  "./assets/mebaru-v144/mouth-part-11.png",
  "./assets/mebaru-v144/mouth-open-00.png",
  "./assets/mebaru-v144/mouth-open-01.png",
  "./assets/mebaru-v144/mouth-open-02.png",
  "./assets/mebaru-v144/mouth-open-03.png",
  "./assets/mebaru-v144/mouth-open-04.png",
  "./assets/mebaru-v144/mouth-open-05.png",
  "./assets/mebaru-v144/mouth-open-06.png",
  "./assets/mebaru-v144/mouth-open-07.png",
  "./assets/mebaru-v144/mouth-open-08.png",
  "./assets/mebaru-v144/mouth-open-09.png",
  "./assets/mebaru-v144/mouth-open-10.png",
  "./assets/mebaru-v144/mouth-open-11.png",
  "./assets/mebaru-v144/turn-00.png",
  "./assets/mebaru-v144/turn-01.png",
  "./assets/mebaru-v144/turn-02.png",
  "./assets/mebaru-v144/turn-03.png",
  "./assets/mebaru-v144/turn-04.png",
  "./assets/fish-nushi-mouth-v68.png",
  "./assets/fish-nushi-turn-v70.png",
  "./assets/audio/underwater-loop.mp3",
  "./assets/audio/fish-swim-small.mp3",
  "./assets/audio/fish-swim-medium.mp3",
  "./assets/audio/fish-swim-large.mp3",
  "./assets/audio/cast-lake-pond.mp3",
  "./assets/audio/cast-river.mp3",
  "./assets/audio/cast-sea-beach.mp3",
  "./assets/audio/cast-sea-harbor.mp3",
  "./assets/audio/cast-throw.mp3",
  "./assets/audio/lure-splash.mp3",
  "./assets/audio/reel-hook-set.mp3",
  "./assets/audio/reel-fish-pull.mp3",
  "./assets/audio/reel-player-wind.mp3",
  "./assets/audio/fish-gill-wash.mp3",
  "./assets/audio/fish-catch.mp3",
  "./assets/audio/dog-pet-bark.mp3",
  "./assets/audio/dog-bark-before-dig.mp3",
  "./assets/audio/dog-dig.mp3",
  "./assets/audio/shrine-draw-bell-v150.mp3",
  "./assets/audio/fortune-win-bell-v150.mp3",
  "./assets/audio/fortune-jackpot-confirm-v150.mp3",
  "./assets/terrain-water-v45.svg",
  "./assets/terrain-grass-v45.svg",
  "./assets/terrain-sand-v45.svg",
  "./assets/terrain-dirt-v45.svg",
  "./assets/terrain-stone-v45.svg",
  "./assets/terrain-field-v45.svg",
];

// The index records the exact CacheStorage location of each verified file.
// Directory and query aliases can share bytes without copying the old cache.
const INDEX_KEY = './__offline_release_index__';
// These sprites are required to draw both saved avatars and their pets. Keep
// this addition independent of the already installed v252-93 game index.
const SPRITE_CACHE = CACHE_NAME + '-sprites-1';
const SPRITE_DIGESTS = {
  'assets/player-boy.png':'c436f30a96e216f3e355636617b0eef7c738653f1fa605f3ed429c64a365bc18',
  'assets/player-girl.png':'450fc7433a5c8e908789375e02b93cf080e342d65767388045eca29604838762',
  'assets/player-boy-walk-v35-final.png':'37ec5441ccaeea447c259913fd1969cffea20a744e9b83cc666916c77dc2648f',
  'assets/player-girl-walk-v35-final.png':'d3c8110c79ee3800bfcbc545f2e81a7d6a40ba592709e745f0950bed23913aef',
  'assets/pet-scenes-v19.svg':'65cd8c5c76d97a4c1fd6e186cb5a9418166df9c38fdf250757f2acd7cf579341',
};
const assetsByPath = new Map();
const aliasPaths = new Map();
const absolute = resource => new URL(resource, self.registration.scope).href;
for (const resource of new Set(CORE_ASSETS)) {
  const file = resource.slice(2).split('?')[0] || 'index.html';
  if (!assetsByPath.has(file)) assetsByPath.set(file, resource);
  aliasPaths.set(absolute(resource), file);
}
aliasPaths.set(absolute(self.SHU_VILLAGE_ENTRY), 'index.html');
for (const file of Object.keys(SPRITE_DIGESTS)) aliasPaths.set(absolute(file), file);

async function verified(response, digest) {
  if (!response || response.status !== 200) return false;
  const bytes = await response.clone().arrayBuffer();
  const hashed = await crypto.subtle.digest('SHA-256', bytes);
  const hex = Array.from(new Uint8Array(hashed), b => b.toString(16).padStart(2, '0')).join('');
  return hex === digest;
}

// A browser may stop an install before its catch handler can clean up.
// Include unfinished files on retry. stageFile checks their full digest,
// and always fetches the release document from its dedicated URL.
async function previousFiles() {
  const inventory = new Map();
  for (const name of (await caches.keys()).reverse()) {
    if (!/^nushi-tsuri-v\d/.test(name)) continue;
    const cache = await caches.open(name);
    for (const request of await cache.keys()) {
      const url = new URL(request.url);
      if (!url.href.startsWith(self.registration.scope)) continue;
      if (!inventory.has(url.pathname)) inventory.set(url.pathname, []);
      inventory.get(url.pathname).push({ name, key: url.href, cache });
    }
  }
  return inventory;
}

async function stageFile(file, resource, previous, cache, cacheName, digest) {
  if (!digest) throw Error('Unpinned offline file: ' + file);
  const address = absolute(file === 'index.html' ? self.SHU_VILLAGE_ENTRY : resource);
  // The v252-85 worker can rewrite its index.html at any moment. Our entry
  // always comes from the dedicated release URL and lives in this cache.
  if (file !== 'index.html') {
    for (const old of previous.get(new URL(address).pathname) || []) {
      const existing = await old.cache.match(old.key);
      if (await verified(existing, digest)) return [old.name, old.key];
    }
  }
  const response = await fetch(new Request(address, {cache:'no-store'}));
  if (!await verified(response, digest)) throw Error('Invalid offline file: ' + file);
  await cache.put(address, response);
  return [cacheName, address];
}

let currentIndex, spriteIndex;
async function readIndex(cache) {
  const marker = await cache.match(absolute(INDEX_KEY));
  return marker ? marker.json() : null;
}
async function makeIndex(cache, name, resources, digests, build) {
  const previous = await previousFiles();
  const files = Object.create(null);
  // Keep a slow download from blocking every other picture, without
  // buffering the entire game at once. Reserve keys in manifest order.
  const queue = Array.from(resources);
  let next = 0, failure;
  async function stageNext() {
    while (!failure && next < queue.length) {
      const [file, resource] = queue[next++];
      files[file] = null;
      try {
        files[file] = await stageFile(file, resource, previous, cache, name, digests[file]);
      } catch (error) {
        // Let in-flight writes finish before installRelease removes a
        // partial cache. No new work or index commit after the first error.
        failure ??= {error};
      }
    }
  }
  await Promise.all([stageNext(), stageNext(), stageNext()]);
  if (failure) throw failure.error;
  return {build, files};
}
async function installRelease() {
  const cache = await caches.open(CACHE_NAME);
  const ready = await readIndex(cache);
  if (ready && ready.build !== self.SHU_VILLAGE_BUILD) throw Error('Release version is already in use');
  let stagedSprites = false;
  try {
    const core = ready || await makeIndex(cache, CACHE_NAME, assetsByPath, self.SHU_VILLAGE_DIGESTS, self.SHU_VILLAGE_BUILD);
    const sprites = await caches.open(SPRITE_CACHE);
    let supplement = await readIndex(sprites);
    if (!supplement) {
      stagedSprites = true;
      const resources = Object.keys(SPRITE_DIGESTS).map(file => [file, './' + file]);
      supplement = await makeIndex(sprites, SPRITE_CACHE, resources, SPRITE_DIGESTS, SPRITE_CACHE);
      await sprites.put(absolute(INDEX_KEY), new Response(JSON.stringify(supplement)));
    }
    if (supplement.build !== SPRITE_CACHE) throw Error('Sprite cache version is already in use');
    if (!ready) await cache.put(absolute(INDEX_KEY), new Response(JSON.stringify(core)));
    currentIndex = core;
    spriteIndex = supplement;
  } catch (error) {
    if (stagedSprites) await caches.delete(SPRITE_CACHE);
    if (!ready) await caches.delete(CACHE_NAME);
    throw error;
  }
}
self.addEventListener('install', event => event.waitUntil(installRelease()));
// Natural activation keeps open pages on their own working release.
self.addEventListener('activate', event => event.waitUntil(Promise.resolve()));

async function getPinned(file) {
  const sprite = Object.hasOwn(SPRITE_DIGESTS, file);
  const name = sprite ? SPRITE_CACHE : CACHE_NAME;
  const cache = await caches.open(name);
  const index = (sprite ? spriteIndex : currentIndex) || await readIndex(cache);
  if (!index || index.build !== (sprite ? SPRITE_CACHE : self.SHU_VILLAGE_BUILD)) return;
  if (sprite) spriteIndex = index;
  else currentIndex = index;
  const pointer = index.files[file];
  if (!pointer) return;
  const source = pointer[0] === name ? cache : await caches.open(pointer[0]);
  return source.match(pointer[1]);
}

// Only same-scope game art and sounds may inherit an exact old request.
// Never recover executable code, documents, partial media or error pages.
function mediaType(request, url) {
  if (request.mode === 'navigate' || !url.href.startsWith(absolute('assets/'))) return;
  if (request.destination && !['image','audio','video'].includes(request.destination)) return;
  if (/\.(png|jpe?g|webp|gif|svg|avif)$/i.test(url.pathname)) return 'image/';
  if (/\.(mp3|ogg|wav|m4a)$/i.test(url.pathname)) return 'audio/';
  if (/\.(mp4|webm)$/i.test(url.pathname)) return 'video/';
}
function usableMedia(response, type) {
  return response?.status === 200 && response.headers.get('Content-Type')?.toLowerCase().startsWith(type);
}
async function offlineMedia(request, type) {
  for (const name of (await caches.keys()).reverse()) {
    if (!/^nushi-tsuri-v\d/.test(name)) continue;
    const cached = await (await caches.open(name)).match(request);
    if (usableMedia(cached, type)) return cached;
  }
}
// A canonical launch can discover the next game while the previous worker still
// controls this tab. Only the pinned game is used when the release check fails.
async function newerReleasePage() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  const options = {cache:'no-store', mode:'same-origin', redirect:'error', signal:controller.signal};
  try {
    const marker = await fetch(new Request(absolute('./current-release.json'), options));
    if (marker.status !== 200) return;
    const {entry, sha256} = await marker.json();
    const pattern = /^\.\/release-(0|[1-9]\d*)-(0|[1-9]\d*)\.html$/;
    const latest = typeof entry === 'string' && pattern.exec(entry);
    if (!latest || typeof sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(sha256)) return;
    const [major, minor] = latest.slice(1).map(Number);
    const [ownMajor, ownMinor] = pattern.exec(self.SHU_VILLAGE_ENTRY).slice(1).map(Number);
    if (!Number.isSafeInteger(major) || !Number.isSafeInteger(minor) ||
        major < ownMajor || (major === ownMajor && minor <= ownMinor)) return;

    const page = await fetch(new Request(absolute(entry), options));
    if (/^text\/html(?:\s*;|$)/i.test(page.headers.get('Content-Type') || '') &&
        await verified(page, sha256)) return page;
  } catch (_) { /* Offline, timed out or incomplete release; use the installed entry. */ }
  finally { clearTimeout(timeout); }
}
async function respond(event, file, checkForUpdate) {
  const request = event.request;
  if (checkForUpdate) {
    const newer = await newerReleasePage();
    if (newer) return newer;
  }
  if (file) {
    try {
      const cached = await getPinned(file);
      if (cached) return cached;
    } catch (_) { /* Online recovery still checks the release digest. */ }
    const resource = file === 'index.html' ? self.SHU_VILLAGE_ENTRY : (assetsByPath.get(file) || './' + file);
    const fetched = await fetch(new Request(absolute(resource), {cache:'no-store'}));
    return await verified(fetched, SPRITE_DIGESTS[file] || self.SHU_VILLAGE_DIGESTS[file]) ? fetched : Response.error();
  }
  const url = new URL(request.url);
  const type = mediaType(request, url);
  const versioned = /-v\d/i.test(url.pathname) || url.searchParams.has('v') || url.searchParams.has('sha256');
  let cache;
  try {
    cache = await caches.open(CACHE_NAME);
    if (!type || versioned) {
      const cached = await cache.match(request);
      if (cached && (!type || usableMedia(cached, type))) return cached;
    }
  } catch (_) { /* CacheStorage may be unavailable. */ }
  let response;
  try {
    response = await fetch(request);
  } catch (error) {
    if (type) return await offlineMedia(request, type) || Response.error();
    throw error;
  }
  if (cache && (type ? usableMedia(response, type) : response.status === 200)) {
    const copy = response.clone();
    event.waitUntil(cache.put(request, copy).catch(() => {}));
  }
  return response;
}
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  const url = new URL(request.url);
  const scope = new URL(self.registration.scope);
  const canonical = url.pathname === scope.pathname || url.pathname === scope.pathname + 'index.html';
  const file = request.mode === 'navigate' && (canonical || url.pathname === new URL(absolute(self.SHU_VILLAGE_ENTRY)).pathname)
    ? 'index.html' : aliasPaths.get(url.href);
  event.respondWith(respond(event, file, canonical && request.mode === 'navigate').catch(() => Response.error()));
});
