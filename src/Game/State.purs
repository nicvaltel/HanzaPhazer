module Game.State where

import Prelude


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


initialState :: PlayerState
initialState =
  { gold: 100
  , goods: { grain: 0, beer: 0, cloth: 0 }
  , city: "Москва"
  }


updateState :: PlayerState -> String -> PlayerState
updateState st event = case event of
  "buy:grain"  -> st { goods { grain = st.goods.grain + 1 }, gold = st.gold - 10 }
  "sell:grain" -> st { goods { grain = st.goods.grain - 1 }, gold = st.gold + 10 }
  "buy:beer"   -> st { goods { beer  = st.goods.beer + 1 }, gold = st.gold - 15 }
  "sell:beer"  -> st { goods { beer  = st.goods.beer - 1 }, gold = st.gold + 15 }
  "buy:cloth"  -> st { goods { cloth = st.goods.cloth + 1 }, gold = st.gold - 20 }
  "sell:cloth" -> st { goods { cloth = st.goods.cloth - 1 }, gold = st.gold + 20 }
  _            -> st