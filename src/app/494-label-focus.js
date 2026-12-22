/* ================= a new label's text box and Undo =================
   Placing a label puts the keyboard in its text box, and takes it back there a few times in the first moments (focusLabelText, 180-underlay.js), because the
   press that placed it and the next redraw take it away. Two faults came of that (the intermittent check mx-ec-d2-c7-text, traced 22 Dec 2026):
   - Undo straight after placing a label went to the text box, where there was nothing to undo, so the label stayed. In a box nobody has typed in, Undo and Redo
     now mean the plan's. Once something is typed they are the box's own, as in any field.
   - the box took the keyboard back even when the person had gone on to something else. A new press anywhere ends that. */
addEventListener('pointerdown',()=>{LBL_UNTIL=0},true);
addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey)return;const k=e.key.toLowerCase(),t=e.target;if(k!=='z'&&k!=='y')return;
  if(!t||t.id!=='f-text'||t.value!==t.defaultValue)return;e.preventDefault();e.stopImmediatePropagation();LBL_UNTIL=0;t.blur();if(k==='y'||e.shiftKey)redo();else undo()},true);
