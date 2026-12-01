import test from 'node:test';import assert from 'node:assert/strict';
import {contextRange,calibrationFloor,pickCarVerse} from '../src/car-core.ts';
test('word correction includes prior word and stops at the next strong break',()=>{const words=[{t:'munach'},{t:'tipcha'},{t:'esnachta'},{t:'mercha'}],times=[[0,1],[1,2],[2,3],[3,4]];assert.deepEqual(contextRange(1,words,times),[0,3]);});
test('calibration floor is finite and bounded',()=>{assert.equal(calibrationFloor([]),3);assert.ok(calibrationFloor([1,2,9])<=12);assert.ok(calibrationFloor([.1,.2])>=3);});
test('car selection excludes recent verses and honors trouble-only filter',()=>{const p={items:{},recent:[],trouble:{'2:1':true},learned:{}};assert.equal(pickCarVerse([0,1,2],p,[0,1],true),2);assert.equal(pickCarVerse([0,1],p,[],true),null);assert.equal(pickCarVerse([0,1,2],p,[1,2],false),0);});
