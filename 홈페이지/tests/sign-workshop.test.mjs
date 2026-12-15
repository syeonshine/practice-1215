import test from 'node:test';import assert from 'node:assert/strict';
import {createSign,updateSign,displayName} from '../sign-workshop-state.mjs';
test('empty name uses a visible default and fresh states are independent',()=>{assert.equal(displayName(createSign()),'우리 집 오리탕');assert.notEqual(createSign(),createSign());});
test('names and captions bound Unicode codepoints without splitting emoji',()=>{const s=updateSign(createSign(),{name:'😀'.repeat(20),caption:'가'.repeat(40)});assert.equal([...s.name].length,12);assert.equal([...s.caption].length,24);assert.equal(s.name.includes('\uFFFD'),false);});
test('invalid styles ignored, literal text retained, no mutation',()=>{const a=createSign(),b=updateSign(a,{theme:'bad',font:'bad',motif:'bad',name:'<가족>'});assert.equal(b.theme,a.theme);assert.equal(b.font,a.font);assert.equal(b.motif,a.motif);assert.equal(b.name,'<가족>');assert.equal(a.name,'');});
