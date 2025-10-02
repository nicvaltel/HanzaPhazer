module View.Html.Phaser where


import Prelude

import Control.Promise (Promise, toAffE)
import Effect (Effect)
import Effect.Aff (Aff)
import Effect.Ref (Ref)
import Unsafe.Coerce (unsafeCoerce)



foreign import _startGame :: Effect Unit
foreign import _registerEventRef :: Ref (Array String) -> Effect Unit

startGame :: Effect Unit
startGame = _startGame


registerEventRef :: Ref (Array String) -> Effect Unit
registerEventRef = _registerEventRef
