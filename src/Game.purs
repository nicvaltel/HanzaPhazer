module Game where

import Prelude

import Effect (Effect)
import Effect.Console (log)
import Game.State as GS
import View.Html.Phaser (registerCallback, startGame)


type Goods =
  { grain :: Int
  , beer  :: Int
  , cloth :: Int
  }

type PlayerState =
  { gold  :: Int
  , goods :: Goods
  , city  :: String
  }


updateState :: GS.PlayerState -> String -> GS.PlayerState
updateState st event = case event of
  "buy:grain"  -> st { goods { grain = st.goods.grain + 1 }, gold = st.gold - 10 }
  "sell:grain" -> st { goods { grain = st.goods.grain - 1 }, gold = st.gold + 10 }
  "buy:beer"   -> st { goods { beer  = st.goods.beer + 1 }, gold = st.gold - 15 }
  "sell:beer"  -> st { goods { beer  = st.goods.beer - 1 }, gold = st.gold + 15 }
  "buy:cloth"  -> st { goods { cloth = st.goods.cloth + 1 }, gold = st.gold - 20 }
  "sell:cloth" -> st { goods { cloth = st.goods.cloth - 1 }, gold = st.gold + 20 }
  _            -> st


runGame :: Effect Unit
runGame = do
  let state = GS.initialState
  registerCallback \event -> do
    log $ "Получено событие из игры: " <> event
    -- тут можно вызвать функцию updateState state event
  startGame