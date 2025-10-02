module Main where

-- npm install phaser
-- spago bundle-app --to static/scripts/app.js --platform browser

import Prelude

import Effect (Effect)
import Effect.Console (log)
import Game as Game

main :: Effect Unit
main = do
  Game.runGame
  log "DONE"


