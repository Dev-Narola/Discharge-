import json

import pytest

from discharge.reel import load

AVA = "Identity/AVA-POULSON/Glamorous Entrepreneur in Warm Workspace.png"
DIYA = "Identity/DIYA-SHARMA/Warm Indian Portrait with Roses and Jhumkas-2.png"


def script(tmp_path, brand="intl_tech", photo=AVA, seconds=6, **extra):
    path = tmp_path / "reel.json"
    scenes = [
        {"seconds": seconds, "title": "Hello"} | ({"photo": photo} if photo else {})
    ]
    path.write_text(
        json.dumps({"brand": brand, "scenes": scenes} | extra), encoding="utf-8"
    )
    return path


def test_disclosures_come_from_the_brand_book(tmp_path):
    # A script cannot replace the label or hide the ad line with its own keys.
    data = load(script(tmp_path, label="Ava", ad="none"))
    assert data["label"] == "Ava Poulson · AI-generated creator"
    assert data["ad"] is None
    data = load(script(tmp_path, brand="india_beauty", photo=DIYA, affiliate=True))
    assert data["ad"].startswith("#ad · As an Amazon Associate")


@pytest.mark.parametrize(
    "bad",
    [
        {"photo": DIYA},  # another brand's persona
        {"photo": "Identity/AVA-POULSON/../../README.md"},
        {"photo": "Identity/AVA-POULSON/missing.png"},
        {"photo": None},
        {"seconds": 3},
        {"seconds": 91},
        {"brand": "x_bip"},
    ],
)
def test_bad_scripts_are_rejected(tmp_path, bad):
    with pytest.raises(ValueError):
        load(script(tmp_path, **bad))
