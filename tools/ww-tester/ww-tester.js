// Water Wizard Tester v0.001
// Standalone companion test helper for Water Wizard (not part of the end-user Water Wizard plugin).
/* global registerPlugin */

var WW_TESTER_NAME = "Water Wizard Tester";
var WW_TESTER_VERSION = "0.001";
var WW_TESTER_WINDOW_CLASS = "ww-tester-window";
var WW_TESTER_LEGACY_KEY = "OpenAI.RiverWaterfallBuilder.TestSelection.v1";
var WW_TESTER_NAMED_KEY = "OpenAI.RiverWaterfallBuilder.NamedTestData.v1";
var WW_BRIDGE_REQ_KEY = "WaterWizard.TestBridge.Request";
var WW_BRIDGE_RES_KEY = "WaterWizard.TestBridge.Response";

var wwTesterSelectedIndex = 0;
var wwTesterActiveName = "";
var wwTesterStatus = "Ready. Open Water Wizard, draw a river, or load a saved test case.";
var wwTesterBusy = false;
var wwTesterDeleteArmedName = "";
var wwTesterReqSeq = 0;
var wwTesterPendingPoll = null;

function wwTesterLog(message) {
    console.log("[" + WW_TESTER_NAME + "] " + String(message));
}

function wwTesterReadStore() {
    var data = null;
    try { data = context.sharedStorage.get(WW_TESTER_NAMED_KEY); }
    catch (err) { wwTesterLog("Could not read saved test cases: " + err); }
    if (!data || !Array.isArray(data.names) || !data.cases) {
        data = { names: [], cases: {} };
    }
    var legacy = null;
    try { legacy = context.sharedStorage.get(WW_TESTER_LEGACY_KEY); }
    catch (err) { legacy = null; }
    if (legacy && legacy.format === 1 && !data.names.length) {
        var legacyName = "Original Test Case";
        data.names.push(legacyName);
        data.cases[legacyName] = legacy;
        try { context.sharedStorage.set(WW_TESTER_NAMED_KEY, data); }
        catch (err) { wwTesterLog("Could not migrate legacy test case: " + err); }
    }
    var validNames = data.names.filter(function (n) {
        return typeof n === "string" && !!data.cases[n];
    });
    return { names: validNames, cases: data.cases };
}

function wwTesterWriteStore(data) {
    context.sharedStorage.set(WW_TESTER_NAMED_KEY, {
        names: data.names.slice(),
        cases: data.cases
    });
}

function wwTesterClearPoll() {
    if (wwTesterPendingPoll !== null) {
        try { context.clearInterval(wwTesterPendingPoll); } catch (e) {}
        wwTesterPendingPoll = null;
    }
}

function wwTesterSendBridge(req, onDone) {
    if (typeof globalThis !== "undefined" &&
        globalThis.__waterWizardTestBridge &&
        typeof globalThis.__waterWizardTestBridge.handle === "function") {
        var directRes;
        try { directRes = globalThis.__waterWizardTestBridge.handle(req); }
        catch (err) { directRes = { ok: false, error: String(err) }; }
        onDone(directRes || { ok: false, error: "Empty response from Water Wizard." });
        return;
    }

    wwTesterClearPoll();
    var reqId = "wwt-" + Date.now() + "-" + (++wwTesterReqSeq);
    var payload = {};
    for (var k in req) {
        if (Object.prototype.hasOwnProperty.call(req, k)) payload[k] = req[k];
    }
    payload.id = reqId;
    try {
        context.sharedStorage.set(WW_BRIDGE_RES_KEY, null);
        context.sharedStorage.set(WW_BRIDGE_REQ_KEY, payload);
    } catch (err) {
        onDone({ ok: false, error: "Could not send request to Water Wizard: " + String(err) });
        return;
    }

    var attempts = 0;
    wwTesterBusy = true;
    wwTesterRefreshWindow();
    wwTesterPendingPoll = context.setInterval(function () {
        attempts++;
        var res = null;
        try { res = context.sharedStorage.get(WW_BRIDGE_RES_KEY); }
        catch (e) { res = null; }
        if (res && res.id === reqId) {
            wwTesterClearPoll();
            wwTesterBusy = false;
            try { context.sharedStorage.set(WW_BRIDGE_RES_KEY, null); } catch (e) {}
            onDone(res);
            return;
        }
        if (attempts >= 20) {
            wwTesterClearPoll();
            wwTesterBusy = false;
            try { context.sharedStorage.set(WW_BRIDGE_REQ_KEY, null); } catch (e) {}
            onDone({
                ok: false,
                error: "Water Wizard did not respond. Make sure Water Wizard is installed and enabled."
            });
        }
    }, 100);
}

function wwTesterSelectedName(store) {
    if (!store.names.length) return "";
    var idx = Math.max(0, Math.min(wwTesterSelectedIndex, store.names.length - 1));
    return store.names[idx];
}

function wwTesterSetStatus(text) {
    wwTesterStatus = String(text || "");
    wwTesterRefreshWindow();
}

function wwTesterLoadSelected() {
    if (wwTesterBusy) return;
    wwTesterDeleteArmedName = "";
    var store = wwTesterReadStore();
    var chosen = wwTesterSelectedName(store);
    if (!chosen || !store.cases[chosen]) {
        wwTesterSetStatus("No saved test case selected.");
        return;
    }
    wwTesterSetStatus('Loading "' + chosen + '"...');
    wwTesterSendBridge({ action: "loadFixture", name: chosen, fixture: store.cases[chosen] }, function (res) {
        if (!res || !res.ok) {
            wwTesterSetStatus((res && res.error) ? res.error : "Could not load test case.");
            return;
        }
        wwTesterActiveName = chosen;
        wwTesterLog('Loaded "' + chosen + '" into Water Wizard.');
        wwTesterSetStatus(res.message || ('Loaded "' + chosen + '".'));
    });
}

function wwTesterSaveNamed(name, fixture) {
    name = String(name || "").trim();
    if (!name) {
        wwTesterSetStatus("Save canceled: enter a non-empty name.");
        return;
    }
    try {
        var store = wwTesterReadStore();
        if (!Object.prototype.hasOwnProperty.call(store.cases, name)) {
            store.names.push(name);
        }
        store.cases[name] = fixture;
        wwTesterWriteStore(store);
        wwTesterActiveName = name;
        wwTesterSelectedIndex = Math.max(0, store.names.indexOf(name));
        wwTesterDeleteArmedName = "";
        var wfCount = Array.isArray(fixture.waterfallSettings) ? fixture.waterfallSettings.length : 0;
        wwTesterLog('Saved "' + name + '" (' + fixture.points.length + " points, " + wfCount + " waterfall settings).");
        wwTesterSetStatus('Saved "' + name + '": ' + fixture.points.length + " points, " + wfCount + " waterfall settings.");
        wwTesterOpenWindow(true);
    } catch (err) {
        wwTesterSetStatus("Could not save test case: " + String(err));
    }
}

function wwTesterSaveCurrent() {
    if (wwTesterBusy) return;
    wwTesterDeleteArmedName = "";
    wwTesterSetStatus("Reading current river selection from Water Wizard...");
    wwTesterSendBridge({ action: "captureFixture" }, function (res) {
        if (!res || !res.ok || !res.fixture) {
            wwTesterSetStatus((res && res.error) ? res.error : "Could not read selection from Water Wizard.");
            return;
        }
        if (typeof ui.showTextInput !== "function") {
            wwTesterSetStatus("This OpenRCT2 build does not support the text entry dialog.");
            return;
        }
        var store = wwTesterReadStore();
        var suggested = res.activeTestName || wwTesterActiveName || wwTesterSelectedName(store) || "New Test Case";
        ui.showTextInput({
            title: "Save Test Data",
            description: "Enter a name (existing names are overwritten):",
            initialValue: suggested,
            maxLength: 64,
            callback: function (value) {
                if (value !== null && value !== undefined) {
                    wwTesterSaveNamed(value, res.fixture);
                } else {
                    wwTesterSetStatus("Save canceled.");
                }
            }
        });
    });
}

function wwTesterDeleteSelected() {
    if (wwTesterBusy) return;
    var store = wwTesterReadStore();
    var chosen = wwTesterSelectedName(store);
    if (!chosen || !store.cases[chosen]) {
        wwTesterDeleteArmedName = "";
        wwTesterSetStatus("No saved test case to delete.");
        return;
    }
    if (wwTesterDeleteArmedName !== chosen) {
        wwTesterDeleteArmedName = chosen;
        wwTesterSetStatus('Click Delete again to remove "' + chosen + '".');
        return;
    }
    try {
        delete store.cases[chosen];
        store.names = store.names.filter(function (n) { return n !== chosen; });
        wwTesterWriteStore(store);
        if (wwTesterActiveName === chosen) wwTesterActiveName = "";
        wwTesterSelectedIndex = Math.max(0, Math.min(wwTesterSelectedIndex, store.names.length - 1));
        wwTesterDeleteArmedName = "";
        wwTesterLog('Deleted saved test case "' + chosen + '".');
        wwTesterSetStatus('Deleted "' + chosen + '".');
        wwTesterOpenWindow(true);
    } catch (err) {
        wwTesterSetStatus("Could not delete test case: " + String(err));
    }
}

function wwTesterSaveLog() {
    if (wwTesterBusy) return;
    wwTesterDeleteArmedName = "";
    wwTesterSetStatus("Saving Water Wizard diagnostic log...");
    wwTesterSendBridge({ action: "saveLog" }, function (res) {
        if (!res || !res.ok) {
            wwTesterSetStatus((res && res.error) ? res.error : "Could not save Water Wizard log.");
            return;
        }
        wwTesterSetStatus(res.message || "Saved Water Wizard diagnostic log.");
    });
}

function wwTesterRefreshWindow() {
    var win = ui.getWindow(WW_TESTER_WINDOW_CLASS);
    if (!win) return;
    var store = wwTesterReadStore();
    var hasCases = store.names.length > 0;
    if (hasCases && wwTesterSelectedIndex >= store.names.length) {
        wwTesterSelectedIndex = store.names.length - 1;
    }
    var chosen = wwTesterSelectedName(store);
    var dropdown = win.findWidget("wwTesterCaseDropdown");
    if (dropdown) {
        dropdown.items = hasCases ? store.names : ["(No saved test cases)"];
        dropdown.selectedIndex = hasCases ? wwTesterSelectedIndex : 0;
        dropdown.isDisabled = !hasCases || wwTesterBusy;
    }
    var loadBtn = win.findWidget("wwTesterLoadButton");
    if (loadBtn) loadBtn.isDisabled = !hasCases || wwTesterBusy;
    var saveBtn = win.findWidget("wwTesterSaveButton");
    if (saveBtn) saveBtn.isDisabled = wwTesterBusy;
    var delBtn = win.findWidget("wwTesterDeleteButton");
    if (delBtn) {
        delBtn.isDisabled = !hasCases || wwTesterBusy;
        delBtn.text = (wwTesterDeleteArmedName && wwTesterDeleteArmedName === chosen) ? "Confirm Delete" : "Delete";
    }
    var logBtn = win.findWidget("wwTesterSaveLogButton");
    if (logBtn) logBtn.isDisabled = wwTesterBusy;
    var statusLabel = win.findWidget("wwTesterStatusLabel");
    if (statusLabel) statusLabel.text = wwTesterStatus;
}

function wwTesterOpenWindow(recreate) {
    var existing = ui.getWindow(WW_TESTER_WINDOW_CLASS);
    var prevX = existing ? existing.x : undefined;
    var prevY = existing ? existing.y : undefined;
    if (existing && !recreate) {
        existing.bringToFront();
        wwTesterRefreshWindow();
        return;
    }
    if (existing) existing.close();

    var store = wwTesterReadStore();
    var hasCases = store.names.length > 0;
    if (hasCases && wwTesterActiveName && store.names.indexOf(wwTesterActiveName) >= 0) {
        wwTesterSelectedIndex = store.names.indexOf(wwTesterActiveName);
    } else if (wwTesterSelectedIndex >= store.names.length) {
        wwTesterSelectedIndex = Math.max(0, store.names.length - 1);
    }
    var chosen = wwTesterSelectedName(store);

    ui.openWindow({
        classification: WW_TESTER_WINDOW_CLASS,
        x: prevX,
        y: prevY,
        title: WW_TESTER_NAME + " v" + WW_TESTER_VERSION,
        width: 390,
        height: 218,
        colours: [7, 7, 7],
        onClose: function () {
            wwTesterDeleteArmedName = "";
        },
        widgets: [
            { type: "groupbox", x: 10, y: 20, width: 370, height: 86, text: "Saved Test Cases" },
            { type: "label", x: 20, y: 42, width: 70, height: 18, text: "Test case:" },
            {
                type: "dropdown",
                name: "wwTesterCaseDropdown",
                x: 92,
                y: 39,
                width: 276,
                height: 22,
                items: hasCases ? store.names : ["(No saved test cases)"],
                selectedIndex: hasCases ? wwTesterSelectedIndex : 0,
                isDisabled: !hasCases || wwTesterBusy,
                onChange: function (index) {
                    wwTesterSelectedIndex = index;
                    wwTesterDeleteArmedName = "";
                    wwTesterRefreshWindow();
                }
            },
            {
                type: "button",
                name: "wwTesterLoadButton",
                x: 20,
                y: 70,
                width: 112,
                height: 24,
                text: "Load Selected",
                isDisabled: !hasCases || wwTesterBusy,
                onClick: wwTesterLoadSelected
            },
            {
                type: "button",
                name: "wwTesterSaveButton",
                x: 138,
                y: 70,
                width: 118,
                height: 24,
                text: "Save Current...",
                isDisabled: wwTesterBusy,
                onClick: wwTesterSaveCurrent
            },
            {
                type: "button",
                name: "wwTesterDeleteButton",
                x: 262,
                y: 70,
                width: 106,
                height: 24,
                text: (wwTesterDeleteArmedName && wwTesterDeleteArmedName === chosen) ? "Confirm Delete" : "Delete",
                isDisabled: !hasCases || wwTesterBusy,
                onClick: wwTesterDeleteSelected
            },
            { type: "groupbox", x: 10, y: 114, width: 370, height: 54, text: "Diagnostics" },
            {
                type: "button",
                name: "wwTesterSaveLogButton",
                x: 20,
                y: 134,
                width: 348,
                height: 24,
                text: "Save Water Wizard Log",
                isDisabled: wwTesterBusy,
                onClick: wwTesterSaveLog
            },
            {
                type: "label",
                name: "wwTesterStatusLabel",
                x: 14,
                y: 176,
                width: 362,
                height: 32,
                text: wwTesterStatus
            }
        ]
    });
}

registerPlugin({
    name: WW_TESTER_NAME,
    version: WW_TESTER_VERSION,
    authors: ["JeremyRadosh"],
    type: "local",
    licence: "MIT",
    targetApiVersion: 114,
    main: function () {
        if (typeof ui === "undefined") return;
        ui.registerMenuItem(WW_TESTER_NAME, function () {
            wwTesterOpenWindow(false);
        });
        wwTesterLog("Loaded v" + WW_TESTER_VERSION + ". Open from the Map menu.");
    }
});
