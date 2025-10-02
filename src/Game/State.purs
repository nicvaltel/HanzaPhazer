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
