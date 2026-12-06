// Review-only chapter, newly drafted from the owner's sequence. Not approved canon.
VAR approach = ""
VAR sticker = false
VAR candle = false
VAR hoodie = false
VAR route = false
VAR encounter = false
VAR result = ""
VAR journal = false
VAR reflection = ""
VAR deduced = false
VAR resolution = ""
VAR ended = false
VAR cards_entered = false
VAR cards_result = ""
-> entry
=== entry ===
# scene:entry
Derry, after rain. Violet waits beside a shuttered shop. Her orange-red costume seams and pale yellow cuffs catch the streetlight. She is a separate person cosplaying Pennywise, not Pennywise in disguise. Two marks glisten in the wet glass: a little arrow and the reflection of a balloon. Violet watches you study them. A familiar shape can be a clue, or merely something you expected to see. The balloon's reflection trembles even when the shop glass is still. Violet does not move until you choose.
+ [Ask Violet to explain the route before following.]
~ approach = "asked"
Violet points to a marked stairwell. You agree to follow only as far as the table.
-> street
+ [Look for your own clue before following.]
~ approach = "observed"
You notice a sticker beside the stairwell: a small mark repeated below street level.
-> street
+ [End the night without following.]
~ resolution = "early"
-> ending
=== street ===
# scene:street
A sticker on the shop window points toward a drain-shaped symbol. Across the painted backdrop, a balloon marks a second door. The two signs share a colour, but only one carries the arrow.
+ [Inspect the sticker.]
~ sticker = true
# item:sticker
This bubble-free sticker is adapted as a fictional route marker; its arrow is a clue, not an instruction to enter a real drain. Its point ends beneath a narrow arch. You keep that detail in mind.
-> street
+ [Follow the balloon mark instead.] -> false_lead
+ [Follow Violet to the fictional stairwell.] -> below
+ [Leave the investigation here.]
~ resolution = "early"
-> ending
=== false_lead ===
# scene:false_lead
The painted door ends at a wall. Its balloon is a reflection, not a route marker. Violet points to the absence of the arrow. A resemblance alone is not evidence. For a moment the reflected balloon seems to float toward you. When you turn, the passage is still empty. You can correct your route or end the night.
+ [Return to the street and check the sticker.] -> street
+ [Return to the lamp niche with Violet.] -> below
+ [Leave the investigation here.]
~ resolution = "early"
-> ending
=== below ===
# scene:below
Violet holds a candle beneath a covered lamp niche. Her hoodie is part of the cosplay; the person wearing it remains Violet. Two marks are scratched into the fictional set: an arrow beneath an arch, and a balloon with no arrow. You could use the light, or compare your notes with what you see.
+ [Inspect the candle.]
~ candle = true
# item:candle
A glass jar soy wax candle. In this story its light can reveal the route; no purchase is needed.
-> below
+ [Inspect the hoodie.]
~ hoodie = true
# item:hoodie
A black heavyweight hoodie with a bold front badge. Orange-red details and pale yellow cuffs are Violet’s additional costume styling. Violet calls it a costume, not a transformation.
-> below
+ [Inspect the Final Thoughts journal.] -> journal_entry
+ {sticker && reflection == "clue"} [Compare the journal to the two marks.] -> deduction
+ [Return to the street to check the clue.] -> street
+ [Leave before reaching the table.]
~ resolution = "early"
-> ending
+ {candle} [Use the candle to reveal the route.]
~ route = true
Light catches the same arrow you saw above. The dry passage leads to a table.
-> table
=== deduction ===
# scene:deduction
In your journal, the arrow ends beneath an arch. Violet asks which sign repeats that exact detail, rather than simply looking familiar.
+ [Match the arrow beneath the arch.]
~ route = true
~ deduced = true
The mark agrees with your record. You have established a route without relying on the brighter symbol or the candle.
-> discovery
+ [Choose the balloon because it looks familiar.] -> false_lead
+ [Return to the lamp niche.] -> below
+ [Leave without deciding.]
~ resolution = "early"
-> ending
=== discovery ===
# scene:discovery
Beyond the marked passage, a table waits. The arrow on its edge matches the sketch in your journal. In the reflected glass, the balloon seems to pull away. Violet opens her palm: you have found the route. Whether you sit at the table is a different question.
+ [Finish the investigation without playing.]
~ resolution = "evidence"
-> ending
+ [Continue to the table.] -> table
=== table ===
# scene:table
Pennywise waits opposite Violet. The empty chair seems to demand an answer. Violet rests her hand beside the white king, then looks toward the passage: it is still open. You choose Violet's white moves; Pennywise commits a black move before you confirm. Both resolve together under Float Chess rules.
{approach == "asked": Violet repeats the agreed boundary: you can leave at any time.}
{sticker: The sticker's arrow is repeated on the table edge. Your clue led here.}
{deduced: Violet recognizes the route you established in the journal. The games are a separate decision.}
+ [Begin the bounded chess encounter.]
~ encounter = true
# encounter:chess
-> DONE
+ [Leave the table without playing.]
~ result = "left"
-> return_scene
+ [Decline both games and return to the street.]
~ result = "left"
~ resolution = "autonomy"
-> ending
=== return_scene ===
# scene:return_scene
{result:
- "lost": Violet lowers her king. Losing the match does not close the way home.
- "won": Violet wins the match. Pennywise clears a space beside the board.
- "draw": Neither side wins. Violet records the engine's draw and closes the board.
- "bounded": Three simultaneous turns are complete. This chapter's practice encounter ends without declaring a chess winner.
- else: Violet leaves the chess encounter. No winner is declared, and the route remains open.
}
At the next table Violet and Pennywise lay out cards. You can play Float Cards as Violet, or decline. Each side commits one hidden card before both are revealed. Higher rank deals one RP; ties deal none.
+ [Play Float Cards as Violet.]
~ cards_entered = true
# encounter:cards
-> DONE
+ [Watch Violet place a card, then return to the street.] -> ending
+ [Decline the card scene and return to the street.] -> ending
=== cards_return ===
# scene:cards_return
{cards_result:
- "won": Violet wins the card encounter. Pennywise gathers the spent cards.
- "lost": Pennywise wins the card encounter. Violet still keeps the way back open.
- "draw": The card encounter ends in a draw. Both hands are empty.
- else: Violet leaves the card encounter. No winner is declared.
}
+ [Return to the street.] -> ending

=== ending ===
# scene:ending
{resolution == "":
    {result == "won" || result == "lost" || result == "draw" || result == "bounded" || cards_result == "won" || cards_result == "lost" || cards_result == "draw":
        ~ resolution = "strategy"
    - else:
        ~ resolution = "autonomy"
    }
}
~ ended = true
{resolution:
- "early":
    The red reflection vanishes behind you as you turn toward the streetlight. The rain has not changed, but your evening is yours again. You did not solve the investigation, and you do not pretend that you did. You chose not to follow it further. Violet respects that boundary.
- "evidence":
    You and Violet step into the rain. You matched a detail in your journal to the mark on the passage. You did not need a game result to establish what you saw. Violet closes the journal over the sketch. The arrow has served its purpose. Your investigation is complete.
- "strategy":
    You and Violet step into the rain. A match can end in victory, defeat, a draw or a completed practice interval. You have tested a decision under uncertainty, not proven that courage requires winning. Violet puts the board behind her and carries the memory, not the score, into the rain. The encounter result remains exactly as recorded.
- else:
    You and Violet step into the rain. The table did not decide whether you could leave. You ended the encounter, or declined it, on your own terms. The empty chair stays empty. Behind you, the passage remains open. No victory is claimed and nothing further is owed.
}
The chapter is complete. You may review what you noticed, replay with a different choice, or close the chapter. No shop visit or purchase was required.
+ [Inspect the story objects again.] -> objects
+ [Close the chapter.]
The night ends here. Your next decision belongs to you.
-> END
=== objects ===
# scene:objects
The objects remain part of the story. You may inspect them or visit the shop; neither requires a purchase.
+ [Inspect the sticker again.]
~ sticker = true
# item:sticker
A printed arrow: the first clue on the route.
-> objects
+ [Inspect the candle again.]
~ candle = true
# item:candle
A protected light: the route-revealing item.
-> objects
+ [Inspect the hoodie again.]
~ hoodie = true
# item:hoodie
Violet's cosplay layer: costume does not erase her identity.
-> objects
+ [Inspect the Final Thoughts journal again.] -> journal_return
+ [Return to the ending.] -> ending

=== journal_entry ===
# scene:journal_entry
~ journal = true
# item:journal
A spiral-bound journal lies beside the candle. Violet suggests recording what you noticed before deciding what it means. Record the arrow if you have inspected it; otherwise return to check the sticker. No personal writing is requested.
+ {sticker} [Record the route clue.]
~ reflection = "clue"
You record the arrow beneath the arch, rather than its colour. You can now compare that detail with the two marks.
-> below
+ [Close the journal for now.] -> below

=== journal_return ===
# scene:journal_return
~ journal = true
# item:journal
The journal offers a place to separate what happened from what you expected.
+ [Record a thought about the table encounters.]
~ reflection = "encounters"
You note that finishing, losing and choosing to leave are different outcomes. None changes your right to end the evening. Your earlier resolution remains unchanged.
-> objects
+ [Close the journal.] -> objects
