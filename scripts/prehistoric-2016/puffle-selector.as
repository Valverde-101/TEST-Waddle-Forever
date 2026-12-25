// Compatibility selector for the January client. The original archive lacks
// w.puffle.adopt.choosecolor.alien, which JanuaryParty requests on adoption.
stop();
var shell = _global.getCurrentShell();
var party = _global.getCurrentParty().BaseParty.CURRENT_PARTY;
var panel = this.createEmptyMovieClip("januarySelector",100000);
function rectangle(clip, width, height, color)
{
   clip.beginFill(color);
   clip.moveTo(0,0);
   clip.lineTo(width,0);
   clip.lineTo(width,height);
   clip.lineTo(0,height);
   clip.lineTo(0,0);
   clip.endFill();
}
function label(clip, name, value, x, y, width, size, color)
{
   clip.createTextField(name,clip.getNextHighestDepth(),x,y,width,size + 9);
   var field = clip[name];
   field.selectable = false;
   field.text = value;
   var format = new TextFormat();
   format.font = "_sans";
   format.size = size;
   format.color = color;
   format.bold = true;
   format.align = "center";
   field.setTextFormat(format);
}
rectangle(panel,760,480,0x18364A);
label(panel,"title","Dino Puffles",80,12,600,26,0xFFFFFF);
label(panel,"subtitle","Select a puffle to adopt",80,48,600,15,0xCDE8F1);
var colors = [0x434752,0x8655B0,0xC34539,0x398ED1,0xD5A328,0xD76F9F];
var names = ["black","purple","red","blue","yellow","pink"];
var loader = new MovieClipLoader();
var listener = new Object();
listener.onLoadInit = function(target)
{
   target._width = 82;
   target._height = 82;
};
loader.addListener(listener);
var count = 0;
for(var i = 0; i < party.getLengthOfAdoptionVOs(); i++)
{
   var vo = party.getAdoptionVOByIndex(i);
   if(vo.month == "january")
   {
      var id = Number(vo.puffleId);
      var index = id - 1000;
      var card = panel.createEmptyMovieClip("card" + count,panel.getNextHighestDepth());
      card._x = 54 + (count % 3) * 222;
      card._y = 88 + Math.floor(count / 3) * 168;
      var available = party.CONSTANTS.PARTY_DAY >= Number(vo.unlockDay);
      rectangle(card,208,154,available ? colors[index] : 0x53616A);
      label(card,"nameText",vo.puffleType,4,112,200,17,0xFFFFFF);
      label(card,"status",available ? (vo.isMember ? "Members" : "Adopt") : "Coming later",4,132,200,12,0xFFFFFF);
      var preview = card.createEmptyMovieClip("preview",card.getNextHighestDepth());
      preview._x = 63;
      preview._y = 15;
      loader.loadClip(shell.getGlobalContentPath() + "puffle/paper/puffle_" + names[index] + id + "_paper.swf",preview);
      if(available)
      {
         card.dinoId = id;
         card.useHandCursor = true;
         card.onRelease = function()
         {
            var selected = this.dinoId;
            _global.getCurrentInterface().closeContent();
            _global.getCurrentParty().BaseParty.CURRENT_PARTY.sendPuffleAdoption(selected);
         };
      }
      count++;
   }
}
var close = panel.createEmptyMovieClip("close",panel.getNextHighestDepth());
close._x = 652;
close._y = 12;
rectangle(close,92,36,0x32617B);
label(close,"caption","Close",0,4,92,15,0xFFFFFF);
close.onRelease = function() { _global.getCurrentInterface().closeContent(); };
