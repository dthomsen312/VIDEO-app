# edits132: a blow struck while a friend's line is down is not kept (#87, the critic's survey A10)
# What a friend's page asks the host while its line is down is kept and sent when it is back (#14: a building paid for, a
# block laid, a note), up to 300 asks. Their blows were kept with them: a blow on a person ('hit') or a building ('shit')
# struck in a drop landed when the line came back, seconds later, on whoever and whatever stood there then, and a blow on
# a realm's people or fire is a blow against that realm (aggressionBy): a wifi hiccup in a fight could start a war. Now a
# blow is not kept, as a blow on a player already was not ('hurt').
r("if(!MP.room.connected()){ if(net.active&&(topic==='q'||topic==='w'||(topic==='p'&&data&&data.t!=='hurt'))&&MP.outbox.length<300) MP.outbox.push([topic,data]); return; }",
  "if(!MP.room.connected()){ if(net.active&&(topic==='q'&&!(data&&(data.op==='hit'||data.op==='shit'))||topic==='w'||(topic==='p'&&data&&data.t!=='hurt'))&&MP.outbox.length<300) MP.outbox.push([topic,data]); return; }   // (edits132) a blow struck while the line is down is not kept")
