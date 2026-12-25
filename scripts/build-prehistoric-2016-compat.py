"""Rebuild the compatibility SWFs with JPEXS 26.6 (Java 21).

Usage: python scripts/build-prehistoric-2016-compat.py --ffdec-jar /path/to/ffdec-cli.jar --output /tmp/prehistoric-compat
Original archived SWFs are never modified. Review rebuilt SWFs before replacing
the checked-in copies. FFDec may change compression or metadata across versions.
"""
import argparse
import json
from pathlib import Path
import re
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "media/default/prehistoric2016"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--ffdec-jar", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    output = args.output.resolve()
    output.mkdir(parents=True, exist_ok=True)
    command = ["java", "-Xmx768m", "-jar", str(args.ffdec_jar.resolve()), "-onerror", "abort"]

    def rebuild(source, destination, edit):
        with tempfile.TemporaryDirectory() as tmp:
            export = Path(tmp) / "export"
            subprocess.run(command + ["-export", "script", str(export), str(source)], check=True, stdout=subprocess.DEVNULL)
            script = export / "scripts/frame_1/DoAction.as"
            text = script.read_text(encoding="utf-8")
            patch = Path(tmp) / "patch/frame_1/DoAction.as"
            patch.parent.mkdir(parents=True)
            patch.write_text(edit(text), encoding="utf-8")
            subprocess.run(command + ["-importScript", str(source), str(output / destination), str(patch.parents[1])], check=True, stdout=subprocess.DEVNULL)

    def client(text):
        old = "JanuaryParty.init();"
        if text.count(old) != 1:
            raise ValueError("Unexpected January client script")
        return text.replace(old, "JanuaryParty.CONSTANTS.itemCollectionObject = {itemslist:[]};\n   " + old)

    def features(text):
        data = json.loads((ASSETS / "compat/January2016Features.json").read_text(encoding="utf-8"))
        payload = json.dumps(data, separators=(",", ":"), ensure_ascii=True)
        return ("var _currentParty = _global.getCurrentParty().BaseParty.CURRENT_PARTY;\n"
                "var partyJson;\npartyJson = " + json.dumps(payload) + ";\n"
                "_currentParty.CONSTANTS.PARTY_FEATURES = partyJson;\n"
                "_currentParty.loadPartyFeatures();\n")

    def island_map(text):
        old = ("NOTE.goThereBtn.onPress = mapButtonDelegate;\n"
               "   NOTE.noteContainer.goThereBtn.onPress = mapButtonDelegate;")
        new = ("NOTE.goThereBtn.onPress = null;\n"
               "   if(NOTE.noteContainer != undefined)\n"
               "   {\n      NOTE.noteContainer.goThereBtn.onPress = null;\n   }")
        if text.count(old) != 1:
            raise ValueError("Unexpected map script")
        return text.replace(old, new)

    rebuild(ASSETS / "client/ClientParty-PrehistoricParty2016.swf", "ClientParty-January2016.swf", client)
    rebuild(ASSETS / "content/ContentFeatures-PrehistoricParty2016.swf", "ContentFeatures-January2016.swf", features)
    rebuild(ROOT / "media/default/approximation/modern_map.swf", "JanuaryIslandMap.swf", island_map)
    selector = (ROOT / "scripts/prehistoric-2016/puffle-selector.as").read_text(encoding="utf-8")
    rebuild(ASSETS / "close_ups/Close_ups160120_character_dialogue_party_login-PrehistoricParty2016.swf",
            "DinoPuffleSelector-January2016.swf", lambda _: selector)

    # The UFO's concurrent rooms use NovemberParty's cookie indices. Keep
    # their four maze flags and final flag in separate January cookie slots.
    package = Path("__Packages/com/clubpenguin/world/rooms")
    november = "com.clubpenguin.world.rooms2015.automated.party.NovemberParty"
    for n in (5, 6, 7, 9, 11):
        source = ASSETS / f"related/operation-crustacean/rooms/RoomsParty{n}-OperationCrustacean.swf"
        with tempfile.TemporaryDirectory() as tmp:
            export = Path(tmp) / "export"
            subprocess.run(command + ["-export", "script", str(export), str(source)], check=True, stdout=subprocess.DEVNULL)
            patch = Path(tmp) / "patch" / package
            patch.mkdir(parents=True)
            if n == 5:
                script = (export / "scripts" / package / "Party5.as").read_text(encoding="utf-8")
                script, count = re.subn(r"(TASK_ALL_MAZES_COMPLETE_INDEX5 = )4", r"\g<1>15", script)
                if count != 1:
                    raise ValueError("Unexpected UFO engine completion index")
                for i in range(1, 5):
                    key = f"this._currentParty.CONSTANTS.TASK_COMPLETE_INDEX{i}"
                    script = script.replace(f"getQuestVOByTaskIndex({key})", f"getQuestVOByTaskIndex({i - 1})")
                    script = script.replace(f"_loc3_({key})", f"_loc3_({i + 10})")
                script, count = re.subn(r"if\(this\._currentParty\.CONSTANTS\.PARTY_DAY >= _loc\d+_\.unlockDay\)", "if(true)", script)
                if count != 4:
                    raise ValueError("Unexpected UFO engine date gates")
                (patch / "Party5.as").write_text(script, encoding="utf-8")
            else:
                maze = (export / "scripts" / package / "MazeRoom.as").read_text(encoding="utf-8")
                maze = maze.replace(november + ".partyCookie", "_global.getCurrentParty().BaseParty.CURRENT_PARTY.partyCookie")
                (patch / "MazeRoom.as").write_text(maze, encoding="utf-8")
                script = (export / "scripts" / package / f"Party{n}.as").read_text(encoding="utf-8")
                index = {6: 1, 7: 2, 9: 3, 11: 4}[n]
                script = script.replace(november + f".CONSTANTS.TASK_COMPLETE_INDEX{index}", str(index + 10))
                (patch / f"Party{n}.as").write_text(script, encoding="utf-8")
            subprocess.run(command + ["-importScript", str(source), str(output / f"CrustaceanRoom{n}-January2016.swf"),
                                      str(Path(tmp) / "patch")], check=True, stdout=subprocess.DEVNULL)


if __name__ == "__main__":
    main()
