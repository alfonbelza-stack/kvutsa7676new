var YEMOT_TOKEN = PropertiesService.getScriptProperties().getProperty("YEMOT_TOKEN") || "";

function doGet(e) {
  e = e || {};
  var parameters = e.parameter || {};
  var action = parameters.action || "";
  //קשר
  if (action === "kesher") {
    try {
      assertButtonPermission_(KESHER_PERMISSION);
    } catch (err) {
      return HtmlService.createHtmlOutput(
        '<div dir="rtl" style="font-family:Arial;text-align:center;margin-top:80px;color:#a83232;font-size:20px">' +
        'אין לך הרשאה לגשת למערכת קשר.</div>'
      ).setTitle("אין הרשאה");
    }
    return HtmlService.createHtmlOutputFromFile("קשר")
      .setTitle("מערכת תשלומים - קבוצת אחים ורעים")
      .setFaviconUrl("https://i.postimg.cc/yd5gc6fd/sml-qbwzh-ll'-rq'.png")
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  }
  //פתיחים
  //קשר
  if (action === "Openers") {
    var template = HtmlService.createTemplateFromFile("פתיחים");
    template.SCRIPT_URL = ScriptApp.getService().getUrl();

    return template.evaluate()
      .setTitle("העלאת פתיחים למערכת")
      .setFaviconUrl("https://i.postimg.cc/yd5gc6fd/sml-qbwzh-ll'-rq'.png")
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  }
  // פתיחת טופס הרישום הציבורי
  if (action === "questionnaire") {
    return HtmlService
      .createHtmlOutputFromFile("רישום")
      .setTitle("מערכת רישום - קבוצת אחים ורעים")
      .setFaviconUrl("https://i.postimg.cc/yd5gc6fd/sml-qbwzh-ll'-rq'.png")
      .setXFrameOptionsMode(
        HtmlService.XFrameOptionsMode.ALLOWALL
      );
  }
  if (action === "kesherHook") {
    return kesherHookGet_(e);
  }
  var callback = parameters.callback || "callback";
  if (action === "sendMail") {
    return handleSendMail_(parameters, callback);
  }
  if (action === "update") {
    return handleUpdate_(parameters, callback);
  }
  if (action === "getAccess") {
    return handleGetAccess_(callback);
  }
  if (action === "getAdvertisementSettings") {
    return handleGetAdvertisementSettings_(callback);
  }
  if (action === "getAdvertisementSettings") {
    return handleGetAdvertisementSettings_(callback);
  }
  if (
    parameters.sheet ||
    parameters.query ||
    parameters.user
  ) {
    return handleSheetData_(parameters, callback);
  }
  return HtmlService
    .createHtmlOutputFromFile("index")
    .setTitle("קבוצת אחים ורעים")
    .setFaviconUrl("https://i.postimg.cc/yd5gc6fd/sml-qbwzh-ll'-rq'.png")
    .setXFrameOptionsMode(
      HtmlService.XFrameOptionsMode.ALLOWALL
    );
}


function handleSendMail_(parameters, callback) {
  var to = parameters.to || "";
  var senderName = parameters.senderName || "משתמש מערכת";
  var senderMail = parameters.senderMail || "";
  var body = parameters.body || "";
  var subject = parameters.subject || "";
  var type = parameters.type || subject || "הודעה כללית";
  var isPublic =
    parameters.isPublic === "true" ? "כן" : "לא";

  var replyLink = "";

  if (senderMail) {
    replyLink =
      '<a href="mailto:' +
      encodeURIComponent(senderMail) +
      '" style="background:#D4AF37;color:black;padding:12px 25px;text-decoration:none;font-weight:bold;border-radius:5px;box-shadow:0 2px 5px rgba(0,0,0,0.2);">' +
      "לחץ כאן להשבה מהירה" +
      "</a>";
  }

  var publicLine = "";

  if (
    Object.prototype.hasOwnProperty.call(
      parameters,
      "isPublic"
    )
  ) {
    publicLine =
      "<p><strong>האם לפרסם בעלון?</strong> " +
      isPublic +
      "</p>";
  }

  var htmlBody =
    '<div dir="rtl" style="font-family:Segoe UI,Arial;border:3px solid #D4AF37;padding:25px;background-color:#f9f9f9;max-width:600px;margin:auto;border-radius:15px;">' +
    '<div style="text-align:center;border-bottom:2px solid #D4AF37;padding-bottom:15px;margin-bottom:20px;">' +
    '<h1 style="color:#996515;margin:0;">מערכת אחים ורעים</h1>' +
    '<p style="color:#555;font-size:1.1rem;">' +
    escapeHtml_(type) +
    "</p>" +
    "</div>" +
    '<div style="line-height:1.6;color:#333;">' +
    "<p><strong>מאת:</strong> " +
    escapeHtml_(senderName) +
    "</p>" +
    publicLine +
    '<div style="background:#fff;border-right:5px solid #D4AF37;padding:15px;margin:20px 0;font-style:italic;">' +
    escapeHtml_(body).replace(/\n/g, "<br>") +
    "</div>" +
    "</div>" +
    '<div style="text-align:center;margin-top:30px;">' +
    replyLink +
    "</div>" +
    '<p style="font-size:0.8rem;color:#888;text-align:center;margin-top:20px;">' +
    "נשלח דרך מערכת הניהול המרכזית" +
    "</p>" +
    "</div>";

  try {
    MailApp.sendEmail({
      to: to,
      subject:
        type +
        (senderName ? " - " + senderName : ""),
      htmlBody: htmlBody,
      body:
        "מאת: " +
        senderName +
        "\n\n" +
        body
    });

    return jsonp_(
      {
        status: "success"
      },
      callback
    );
  } catch (error) {
    return jsonp_(
      {
        status: "error",
        message: String(error)
      },
      callback
    );
  }
}

//הוספת אברך חדש
function saveNewAvrech(data) {
    if (!data) {
        throw new Error("לא התקבלו נתונים.");
    }

    const firstName = String(data.firstName || "").trim();
    const lastName = String(data.lastName || "").trim();

    if (!firstName || !lastName) {
        throw new Error("שם פרטי ושם משפחה הם שדות חובה.");
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(30000);

    try {
        const ss = SpreadsheetApp.getActiveSpreadsheet();

        const values = {
            firstName: firstName,
            lastName: lastName,
            fatherName: String(data.fatherName || "").trim(),
            fatherInLawName: String(data.fatherInLawName || "").trim(),
            address: String(data.address || "").trim(),
            buildingNumber: String(data.buildingNumber || "").trim(),
            apartmentNumber: String(data.apartmentNumber || "").trim(),
            mobile: String(data.mobile || "").trim(),
            homePhone: String(data.homePhone || "").trim(),
            identityNumber: String(data.identityNumber || "").trim(),
            yeshiva: String(data.yeshiva || "").trim(),
            email: String(data.email || "").trim()
        };

        const sheetMaps = {
            "ראשי": {
                A: "לא",
                B: values.firstName,
                C: values.lastName,
                E: values.fatherName,
                F: values.fatherInLawName,
                G: values.address,
                H: values.buildingNumber,
                I: values.apartmentNumber,
                K: values.mobile,
                L: values.homePhone,
                M: values.identityNumber,
                O: values.yeshiva,
                P: values.email
            },

            "הגעה": {
                A: values.firstName,
                B: values.lastName,
                C: values.mobile
            },

            "השתתפות באירועים": {
                A: values.firstName,
                B: values.lastName
            },

            "הוראות קבע": {
                B: values.firstName,
                C: values.lastName,
                D: values.mobile
            },

            "יגדיל תורה": {
                A: values.firstName,
                B: values.lastName,
                C: values.mobile
            },

            "חברות": {
                A: values.firstName,
                B: values.lastName,
                C: values.mobile
            },

            "מערכת": {
                A: values.firstName,
                B: values.lastName
            },

            "ריק": {
                A: values.firstName,
                B: values.lastName,
                C: values.mobile
            },

            "תפקידים": {
                A: values.firstName,
                B: values.lastName,
                C: values.mobile
            }
        };

        Object.keys(sheetMaps).forEach(function(sheetName) {
            const sheet = ss.getSheetByName(sheetName);

            if (!sheet) {
                throw new Error(
                    'הגיליון "' + sheetName + '" לא נמצא.'
                );
            }

            writeToFirstEmptyRow(sheet, sheetMaps[sheetName]);
        });

        return {
            success: true,
            message: "האברך נשמר בהצלחה."
        };

    } finally {
        lock.releaseLock();
    }
}

function writeToFirstEmptyRow(sheet, columnMap) {
    const lastColumn = Math.max(sheet.getLastColumn(), 1);
    const lastRow = Math.max(sheet.getLastRow(), 1);

    let targetRow = 2;

    if (lastRow >= 2) {
        const numberOfRows = lastRow - 1;

        const values = sheet
            .getRange(2, 1, numberOfRows, lastColumn)
            .getDisplayValues();

        const formulas = sheet
            .getRange(2, 1, numberOfRows, lastColumn)
            .getFormulas();

        targetRow = lastRow + 1;

        for (let i = 0; i < numberOfRows; i++) {
            const hasText = values[i].some(function(value) {
                return String(value).trim() !== "";
            });

            const hasFormula = formulas[i].some(function(formula) {
                return String(formula).trim() !== "";
            });

            if (!hasText && !hasFormula) {
                targetRow = i + 2;
                break;
            }
        }
    }

    Object.keys(columnMap).forEach(function(columnLetter) {
        const columnNumber = columnLetterToNumber(columnLetter);

        sheet
            .getRange(targetRow, columnNumber)
            .setValue(columnMap[columnLetter]);
    });
}

function columnLetterToNumber(columnLetter) {
    let result = 0;
    const letters = String(columnLetter).toUpperCase();

    for (let i = 0; i < letters.length; i++) {
        result = result * 26 + letters.charCodeAt(i) - 64;
    }

    return result;
}

function handleUpdate_(parameters, callback) {
  try {
    var spreadsheet =
      SpreadsheetApp.openById(
        "1RnipWrfvxJWoSuwt5NCojRh-slKZp1AFwmRuQl5vYCw"
      );
    var sheetName =
      parameters.sheet || "ראשי";
    var sheet =
      spreadsheet.getSheetByName(sheetName);
    var row = Number(parameters.row);
    var column = Number(parameters.column);
    var value = parameters.value || "";
    if (!sheet) {
      return jsonp_(
        {
          status: "error",
          message: "הגיליון לא נמצא: " + sheetName
        },
        callback
      );
    }
    if (!row || !column) {
      return jsonp_(
        {
          status: "error",
          message: "חסרים פרטי שורה או עמודה"
        },
        callback
      );
    }
    sheet
      .getRange(row, column)
      .setValue(value);
    return jsonp_(
      {
        status: "success"
      },
      callback
    );
  } catch (error) {
    return jsonp_(
      {
        status: "error",
        message: String(error)
      },
      callback
    );
  }
}


function handleSheetData_(parameters, callback) {
  try {
    var spreadsheet =
      SpreadsheetApp.openById(
        "1RnipWrfvxJWoSuwt5NCojRh-slKZp1AFwmRuQl5vYCw"
      );

    var sheetName =
      parameters.sheet || "ראשי";

    var sheet =
      spreadsheet.getSheetByName(sheetName);

    if (!sheet) {
      return jsonp_(
        {
          status: "error",
          message: "הגיליון לא נמצא: " + sheetName
        },
        callback
      );
    }

    var data =
      sheet.getDataRange().getValues();

    return jsonp_(data, callback);
  } catch (error) {
    return jsonp_(
      {
        status: "error",
        message: String(error)
      },
      callback
    );
  }
}


function jsonp_(data, callback) {
  var safeCallback = String(
    callback || "callback"
  ).replace(/[^\w.$]/g, "");

  if (!safeCallback) {
    safeCallback = "callback";
  }

  return ContentService
    .createTextOutput(
      safeCallback +
        "(" +
        JSON.stringify(data) +
        ")"
    )
    .setMimeType(
      ContentService.MimeType.JAVASCRIPT
    );
}


function escapeHtml_(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function eventParticipationGetData() {
        var spreadsheet =
                SpreadsheetApp
                        .getActiveSpreadsheet();

        var sheet =
                spreadsheet.getSheetByName(
                        "השתתפות באירועים"
                );

        if (!sheet) {
                throw new Error(
                        'לא נמצא גיליון בשם "השתתפות באירועים"'
                );
        }

        var lastRow =
                sheet.getLastRow();

        var lastColumn =
                Math.max(
                        sheet.getLastColumn(),
                        2
                );

        var values =
                lastRow > 0
                        ? sheet
                                .getRange(
                                        1,
                                        1,
                                        lastRow,
                                        lastColumn
                                )
                                .getDisplayValues()
                        : [];

        var events =
                [];

        for (
                var column = 3;
                column <= lastColumn;
                column++
        ) {
                var title =
                        String(
                                values[0] &&
                                values[0][column - 1]
                                        ? values[0][column - 1]
                                        : ""
                        ).trim();

                if (title) {
                        events.push({
                                column: column,
                                title: title
                        });
                }
        }

        var members =
                [];

        for (
                var row = 2;
                row <= lastRow;
                row++
        ) {
                var firstName =
                        String(
                                values[row - 1][0] || ""
                        ).trim();

                var lastName =
                        String(
                                values[row - 1][1] || ""
                        ).trim();

                if (firstName || lastName) {
                        members.push({
                                row: row,
                                name:
                                        (
                                                firstName +
                                                " " +
                                                lastName
                                        ).trim()
                        });
                }
        }

        return {
                events: events,
                members: members
        };
}


function eventParticipationAddEvent(
        eventName,
        statuses
) {
        var spreadsheet =
                SpreadsheetApp
                        .getActiveSpreadsheet();

        var sheet =
                spreadsheet.getSheetByName(
                        "השתתפות באירועים"
                );

        if (!sheet) {
                throw new Error(
                        'לא נמצא גיליון בשם "השתתפות באירועים"'
                );
        }

        eventName =
                String(
                        eventName || ""
                ).trim();

        if (!eventName) {
                throw new Error(
                        "יש להזין שם אירוע"
                );
        }

        var lastColumn =
                Math.max(
                        sheet.getLastColumn(),
                        2
                );

        var headers =
                sheet
                        .getRange(
                                1,
                                1,
                                1,
                                lastColumn
                        )
                        .getDisplayValues()[0];

        for (
                var i = 2;
                i < headers.length;
                i++
        ) {
                if (
                        String(
                                headers[i] || ""
                        ).trim() === eventName
                ) {
                        throw new Error(
                                "אירוע בשם זה כבר קיים"
                        );
                }
        }

        var newColumn =
                lastColumn + 1;

        if (
                lastColumn === 2 &&
                !sheet
                        .getRange(
                                1,
                                3
                        )
                        .getDisplayValue()
        ) {
                newColumn = 3;
        }

        sheet
                .getRange(
                        1,
                        newColumn
                )
                .setValue(
                        eventName
                );

        statuses =
                Array.isArray(
                        statuses
                )
                        ? statuses
                        : [];

        statuses.forEach(
                function (item) {
                        var row =
                                Number(
                                        item.row
                                );

                        var status =
                                item.status === "V" ||
                                item.status === "&" ||
                                item.status === "X" ||
                                item.status === "?"
                                        ? item.status
                                        : "";

                        if (
                                row >= 2 &&
                                status
                        ) {
                                sheet
                                        .getRange(
                                                row,
                                                newColumn
                                        )
                                        .setValue(
                                                status
                                        );
                        }
                }
        );

        return {
                status: "success",
                message:
                        "האירוע נוסף בהצלחה"
        };
}


function eventParticipationGetReport() {
        var data =
                eventParticipationGetData();

        var spreadsheet =
                SpreadsheetApp
                        .getActiveSpreadsheet();

        var sheet =
                spreadsheet.getSheetByName(
                        "השתתפות באירועים"
                );

        if (!sheet) {
                throw new Error(
                        'לא נמצא גיליון בשם "השתתפות באירועים"'
                );
        }

        var lastRow =
                sheet.getLastRow();

        var lastColumn =
                Math.max(
                        sheet.getLastColumn(),
                        2
                );

        var values =
                lastRow > 0
                        ? sheet
                                .getRange(
                                        1,
                                        1,
                                        lastRow,
                                        lastColumn
                                )
                                .getDisplayValues()
                        : [];

        var totals = {
                participated: 0,
                partiallyParticipated: 0,
                notParticipated: 0,
                unknown: 0
        };

        var eventReports =
                data.events.map(
                        function(event) {
                                return {
                                        column: event.column,
                                        title: event.title,
                                        participated: 0,
                                        partiallyParticipated: 0,
                                        notParticipated: 0,
                                        unknown: 0
                                };
                        }
                );

        var report =
                data.members.map(
                        function(member) {
                                var memberReport = {
                                        row: member.row,
                                        name: member.name,
                                        participated: 0,
                                        partiallyParticipated: 0,
                                        notParticipated: 0,
                                        unknown: 0,
                                        totalEvents: data.events.length,
                                        participationPercent: 0,
                                        sheetOrder: member.row
                                };

                                data.events.forEach(
                                        function(event, eventIndex) {
                                                var value =
                                                        String(
                                                                values[
                                                                        member.row - 1
                                                                ][
                                                                        event.column - 1
                                                                ] || ""
                                                        ).trim();

                                                var status =
                                                        eventNormalizeStatus(
                                                                value
                                                        );

                                                if (
                                                        status === "V"
                                                ) {
                                                        memberReport.participated++;
                                                        totals.participated++;
                                                        eventReports[
                                                                eventIndex
                                                        ].participated++;
                                                } else if (
                                                        status === "&"
                                                ) {
                                                        memberReport.partiallyParticipated++;
                                                        totals.partiallyParticipated++;
                                                        eventReports[
                                                                eventIndex
                                                        ].partiallyParticipated++;
                                                } else if (
                                                        status === "X"
                                                ) {
                                                        memberReport.notParticipated++;
                                                        totals.notParticipated++;
                                                        eventReports[
                                                                eventIndex
                                                        ].notParticipated++;
                                                } else if (
                                                        status === "?"
                                                ) {
                                                        memberReport.unknown++;
                                                        totals.unknown++;
                                                        eventReports[
                                                                eventIndex
                                                        ].unknown++;
                                                }
                                        }
                                );

                                var markedEvents =
                                        memberReport.participated +
                                        memberReport.partiallyParticipated +
                                        memberReport.notParticipated +
                                        memberReport.unknown;

                                memberReport.participationPercent =
                                        markedEvents > 0
                                                ? (
                                                        memberReport.participated /
                                                        markedEvents
                                                ) * 100
                                                : 0;

                                return memberReport;
                        }
                );

        report.sort(
                function(a, b) {
                        if (
                                b.participationPercent !==
                                a.participationPercent
                        ) {
                                return (
                                        b.participationPercent -
                                        a.participationPercent
                                );
                        }

                        return (
                                a.sheetOrder -
                                b.sheetOrder
                        );
                }
        );

        return {
                eventsCount:
                        data.events.length,
                totals:
                        totals,
                eventReports:
                        eventReports,
                report:
                        report
        };
}

function eventParticipationGetEventMembers(column) {
        var data = eventParticipationGetData();

        column = Number(column);

        var eventItem = null;

        data.events.forEach(function(item) {
                if (Number(item.column) === column) {
                        eventItem = item;
                }
        });

        if (!eventItem) {
                throw new Error("האירוע לא נמצא");
        }

        var sheet = SpreadsheetApp
                .getActiveSpreadsheet()
                .getSheetByName("השתתפות באירועים");

        var lastRow = sheet.getLastRow();
        var lastColumn = sheet.getLastColumn();

        var values = sheet.getRange(
                1,
                1,
                lastRow,
                lastColumn
        ).getDisplayValues();

        var members = data.members.map(function(member) {
                return {
                        row: member.row,
                        name: member.name,
                        status: eventNormalizeStatus(
                                values[member.row - 1][column - 1]
                        )
                };
        });

        return {
                column: column,
                title: eventItem.title,
                members: members
        };
}

function eventNormalizeStatus(value) {
        value =
                String(
                        value || ""
                ).trim();

        if (
                value === "V" ||
                value === "✓" ||
                value === "כן"
        ) {
                return "V";
        }

        if (value === "&") {
                return "&";
        }

        if (
                value === "X" ||
                value === "לא"
        ) {
                return "X";
        }

        if (value === "?") {
                return "?";
        }

        return "";
}

function eventParticipationGetMemberEvents(row) {
        var spreadsheet =
                SpreadsheetApp
                        .getActiveSpreadsheet();

        var sheet =
                spreadsheet.getSheetByName(
                        "השתתפות באירועים"
                );

        if (!sheet) {
                throw new Error(
                        'לא נמצא גיליון בשם "השתתפות באירועים"'
                );
        }

        row =
                Number(row);

        if (
                !row ||
                row < 2
        ) {
                throw new Error(
                        "שורת האברך אינה תקינה"
                );
        }

        var lastRow =
                Math.max(
                        sheet.getLastRow(),
                        row
                );

        var lastColumn =
                Math.max(
                        sheet.getLastColumn(),
                        2
                );

        var values =
                sheet
                        .getRange(
                                1,
                                1,
                                lastRow,
                                lastColumn
                        )
                        .getDisplayValues();

        var firstName =
                String(
                        values[row - 1][0] || ""
                ).trim();

        var lastName =
                String(
                        values[row - 1][1] || ""
                ).trim();

        var events = [];

        for (
                var column = 3;
                column <= lastColumn;
                column++
        ) {
                var title =
                        String(
                                values[0][column - 1] || ""
                        ).trim();

                if (!title) {
                        continue;
                }

                events.push({
                        column: column,
                        title: title,
                        status:
                                eventNormalizeStatus(
                                        values[row - 1][column - 1]
                                )
                });
        }

        return {
                row: row,
                name:
                        (
                                firstName +
                                " " +
                                lastName
                        ).trim(),
                events: events
        };
}
// פונקציה לעדכון סימון

function eventParticipationUpdateStatus(
        row,
        column,
        status
) {
        var spreadsheet =
                SpreadsheetApp
                        .getActiveSpreadsheet();

        var sheet =
                spreadsheet.getSheetByName(
                        "השתתפות באירועים"
                );

        if (!sheet) {
                throw new Error(
                        'לא נמצא גיליון בשם "השתתפות באירועים"'
                );
        }

        row =
                Number(row);

        column =
                Number(column);

        status =
                String(
                        status || ""
                );

        var allowedStatuses =
                [
                        "",
                        "V",
                        "&",
                        "X",
                        "?"
                ];

        if (
                row < 2 ||
                column < 3 ||
                allowedStatuses.indexOf(status) === -1
        ) {
                throw new Error(
                        "נתוני העדכון אינם תקינים"
                );
        }

        var cell =
                sheet.getRange(
                        row,
                        column
                );

        if (status === "") {
                cell.clearContent();
        } else {
                cell.setValue(status);
        }

        return {
                status: "success",
                message: "הסימון עודכן בהצלחה"
        };
}

function eventParticipationGetMemberEvents(
        row
) {
        var spreadsheet =
                SpreadsheetApp
                        .getActiveSpreadsheet();

        var sheet =
                spreadsheet.getSheetByName(
                        "השתתפות באירועים"
                );

        if (!sheet) {
                throw new Error(
                        'לא נמצא גיליון בשם "השתתפות באירועים"'
                );
        }

        row =
                Number(row);

        if (
                !row ||
                row < 2
        ) {
                throw new Error(
                        "שורת אברך אינה תקינה"
                );
        }

        var lastColumn =
                Math.max(
                        sheet.getLastColumn(),
                        2
                );

        var values =
                sheet
                        .getRange(
                                1,
                                1,
                                Math.max(
                                        sheet.getLastRow(),
                                        row
                                ),
                                lastColumn
                        )
                        .getDisplayValues();

        var firstName =
                String(
                        values[row - 1][0] || ""
                ).trim();

        var lastName =
                String(
                        values[row - 1][1] || ""
                ).trim();

        var events =
                [];

        for (
                var column = 3;
                column <= lastColumn;
                column++
        ) {
                var title =
                        String(
                                values[0][column - 1] || ""
                        ).trim();

                if (!title) {
                        continue;
                }

                var status =
                        String(
                                values[row - 1][column - 1] || ""
                        ).trim();

                if (
                        status === "✓" ||
                        status === "כן"
                ) {
                        status = "V";
                } else if (
                        status === "לא"
                ) {
                        status = "X";
                } else if (
                        status !== "V" &&
                        status !== "&" &&
                        status !== "X" &&
                        status !== "?"
                ) {
                        status = "";
                }

                events.push({
                        column:
                                column,
                        title:
                                title,
                        status:
                                status
                });
        }

        return {
                row:
                        row,

                name:
                        (
                                firstName +
                                " " +
                                lastName
                        ).trim(),

                events:
                        events
        };
}

function eventParticipationUpdateStatus(
        row,
        column,
        status
) {
        var spreadsheet =
                SpreadsheetApp
                        .getActiveSpreadsheet();

        var sheet =
                spreadsheet.getSheetByName(
                        "השתתפות באירועים"
                );

        if (!sheet) {
                throw new Error(
                        'לא נמצא גיליון בשם "השתתפות באירועים"'
                );
        }

        row =
                Number(row);

        column =
                Number(column);

        status =
                String(
                        status || ""
                );

        var allowedStatuses =
                [
                        "",
                        "V",
                        "&",
                        "X",
                        "?"
                ];

        if (
                row < 2 ||
                column < 3 ||
                allowedStatuses.indexOf(status) === -1
        ) {
                throw new Error(
                        "נתוני העדכון אינם תקינים"
                );
        }

        var cell =
                sheet.getRange(
                        row,
                        column
                );

        if (status === "") {
                cell.clearContent();
        } else {
                cell.setValue(
                        status
                );
        }

        return {
                status:
                        "success",
                message:
                        "הסימון עודכן בהצלחה"
        };
}

//דו"ח הוצאות והכנסות
function financeGetDashboard() {
        var sheet =
                financeGetSheet_();

        var rows =
                financeReadRows_(
                        sheet
                );

        var months =
                {};

        rows.forEach(
            function (item) {
                var key =
                    financeMonthKey_(
                        item.date
                    );

                if (!key) {
                    return;
                }

                if (!months[key]) {
                    months[key] = {
                        month: key,
                        income: 0,
                        expense: 0
                    };
                }

                var category =
                    String(
                        item.category || ""
                    ).trim();

                if (
                    category === "חובות" ||
                    category === "ערכות"
                ) {
                    return;
                }

                        if (
                                item.type ===
                                "הכנסה"
                        ) {
                                months[key].income +=
                                        item.amount;
                        }

                        if (
                                item.type ===
                                "הוצאה"
                        ) {
                                months[key].expense +=
                                        item.amount;
                        }
            }
        );

        var monthList =
                Object.keys(
                        months
                )
                        .sort()
                        .map(
                                function (key) {
                                        return {
                                                month: key,
                                                label:
                                                        key,
                                                income:
                                                        months[key]
                                                                .income,
                                                expense:
                                                        months[key]
                                                                .expense,
                                                balance:
                                                        months[key]
                                                                .income -
                                                        months[key]
                                                                .expense
                                        };
                                }
                        );

        return {
                months: monthList
        };
}

function financeGetMonthReport(
        month
) {
        var sheet =
                financeGetSheet_();

        var rows =
                financeReadRows_(
                        sheet
                );

        var selected =
                rows.filter(
                        function (item) {
                                return (
                                        financeMonthKey_(
                                                item.date
                                        ) ===
                                        month
                                );
                        }
                );

        var income =
                0;

        var expense =
                0;

        var categories =
                {};

        selected.forEach(
                function (item) {
                        var category =
                                item.category ||
                                "ללא קטגוריה";

                        if (
                                !categories[
                                        category
                                ]
                        ) {
                                categories[
                                        category
                                ] = {
                                        income: 0,
                                        expense: 0
                                };
                        }

                        if (
                                item.type ===
                                "הכנסה"
                        ) {
                                income +=
                                        item.amount;

                                categories[
                                        category
                                ].income +=
                                        item.amount;
                        }

                        if (
                                item.type ===
                                "הוצאה"
                        ) {
                                expense +=
                                        item.amount;

                                categories[
                                        category
                                ].expense +=
                                        item.amount;
                        }
                }
        );

        return {
                month: month,
                monthLabel:
                        month,
                income: income,
                expense: expense,
                balance:
                        income -
                        expense,
                categories: categories,
                transactions: selected
        };
}


function financeAddTransaction(
        data
) {
        if (!data) {
                throw new Error(
                        "לא התקבלו פרטי התנועה"
                );
        }

        var type =
                String(
                        data.type ||
                        ""
                ).trim();

        var category =
                String(
                        data.category ||
                        "ללא קטגוריה"
                ).trim();

        var amount =
                Number(
                        data.amount
                );

        var hebrewDate =
                String(
                        data.hebrewDate ||
                        ""
                ).trim();

        var description =
                String(
                        data.description ||
                        ""
                ).trim();

        var allowedCategories =
                [
                        "ללא קטגוריה",
                        "אירוע",
                        "רכישה",
                        "ערכות",
                        "חובות",
                        "תקציבים",
                        "הוראות קבע",
                        "שונות"
                ];

        if (
                type !== "הכנסה" &&
                type !== "הוצאה"
        ) {
                throw new Error(
                        "יש לבחור הכנסה או הוצאה"
                );
        }

        if (
                allowedCategories.indexOf(
                        category
                ) === -1
        ) {
                throw new Error(
                        "קטגוריה לא תקינה"
                );
        }

        if (
                !amount ||
                amount <= 0
        ) {
                throw new Error(
                        "יש להזין סכום תקין"
                );
        }

        if (
                !hebrewDate
        ) {
                throw new Error(
                        "יש להזין חודש ושנה עבריים"
                );
        }

        var monthKey =
                financeHebrewMonthKey_(
                        hebrewDate
                );

        if (!monthKey) {
                throw new Error(
                        "יש לכתוב תאריך בצורה: תשרי תשפ״ו"
                );
        }

        if (!description) {
                throw new Error(
                        "יש להזין מהות ההכנסה או ההוצאה"
                );
        }

        var sheet =
                financeGetSheet_();

        sheet.appendRow(
                [
                        type,
                        category,
                        amount,
                        hebrewDate,
                        description,
                        monthKey,
                        new Date()
                ]
        );

        return {
                status: "success",
                message:
                        "התנועה נשמרה בהצלחה"
        };
}

//עדכון תנועה

function financeUpdateTransaction(data) {
        if (!data) {
                throw new Error(
                        "לא התקבלו פרטי התנועה"
                );
        }

        var rowNumber =
                Number(data.rowNumber);

        if (
                !Number.isInteger(rowNumber) ||
                rowNumber < 2
        ) {
                throw new Error(
                        "מספר שורה לא תקין"
                );
        }

        var type =
                String(
                        data.type ||
                        ""
                ).trim();

        var category =
                String(
                        data.category ||
                        "ללא קטגוריה"
                ).trim();

        var amount =
                Number(data.amount);

        var hebrewDate =
                String(
                        data.hebrewDate ||
                        ""
                ).trim();

        var description =
                String(
                        data.description ||
                        ""
                ).trim();

        var allowedCategories =
                [
                        "ללא קטגוריה",
                        "אירוע",
                        "רכישה",
                        "ערכות",
                        "חובות",
                        "תקציבים",
                        "הוראות קבע",
                        "שונות"
                ];

        if (
                type !== "הכנסה" &&
                type !== "הוצאה"
        ) {
                throw new Error(
                        "יש לבחור הכנסה או הוצאה"
                );
        }

        if (
                allowedCategories.indexOf(
                        category
                ) === -1
        ) {
                throw new Error(
                        "קטגוריה לא תקינה"
                );
        }

        if (
                !isFinite(amount) ||
                amount <= 0
        ) {
                throw new Error(
                        "יש להזין סכום תקין"
                );
        }

        if (!hebrewDate) {
                throw new Error(
                        "יש להזין חודש ושנה עבריים"
                );
        }

        var monthKey =
                financeHebrewMonthKey_(
                        hebrewDate
                );

        if (!monthKey) {
                throw new Error(
                        "יש לכתוב תאריך בצורה: תשרי תשפ״ו"
                );
        }

        if (!description) {
                throw new Error(
                        "יש להזין מהות ההכנסה או ההוצאה"
                );
        }

        var sheet =
                financeGetSheet_();

        if (
                rowNumber >
                sheet.getLastRow()
        ) {
                throw new Error(
                        "השורה המבוקשת אינה קיימת"
                );
        }

        /*
         * עדכון עמודות A-F בלבד:
         * A סוג
         * B קטגוריה
         * C סכום
         * D תאריך
         * E מהות
         * F חודש
         *
         * עמודה G נשארת ללא שינוי.
         */
        sheet
                .getRange(
                        rowNumber,
                        1,
                        1,
                        6
                )
                .setValues([
                        [
                                type,
                                category,
                                amount,
                                hebrewDate,
                                description,
                                monthKey
                        ]
                ]);

        return {
                status: "success",
                message:
                        "התנועה עודכנה בהצלחה"
        };
}

//מחיקת תנועה

function financeDeleteTransaction(rowNumber) {
        var row =
                Number(rowNumber);

        if (
                !Number.isInteger(row) ||
                row < 2
        ) {
                throw new Error(
                        "מספר שורה לא תקין"
                );
        }

        var sheet =
                financeGetSheet_();

        if (
                row >
                sheet.getLastRow()
        ) {
                throw new Error(
                        "השורה המבוקשת אינה קיימת"
                );
        }

        sheet.deleteRow(row);

        return {
                status: "success",
                message:
                        "התנועה נמחקה בהצלחה"
        };
}

function financeGetSheet_() {
        var spreadsheet =
                SpreadsheetApp
                        .getActiveSpreadsheet();

        var sheet =
                spreadsheet.getSheetByName(
                        "תנועות"
                );

        if (!sheet) {
                sheet =
                        spreadsheet.insertSheet(
                                "תנועות"
                        );
        }

        if (
                sheet.getLastRow() === 0
        ) {
                sheet
                        .getRange(
                                1,
                                1,
                                1,
                                7
                        )
                        .setValues(
                                [[
                                        "סוג",
                                        "קטגוריה",
                                        "סכום",
                                        "תאריך",
                                        "מהות",
                                        "חודש",
                                        "נוצר בתאריך"
                                ]]
                        );
        }

        return sheet;
}


function financeReadRows_(
        sheet
) {
        var lastRow =
                sheet.getLastRow();
        if (
                lastRow < 2
        ) {
                return [];
        }
        var range =
                sheet.getRange(
                        2,
                        1,
                        lastRow - 1,
                        7
                );
        var values =
                range.getValues();
        var displayValues =
                range.getDisplayValues();

        return values
                .map(
                        function (row, index) {
                                return {
                                        row: row,
                                        rowNumber: index + 2,
                                        displayDate:
                                                displayValues[index][3]
                                };
                        }
                )
                .filter(
                        function (item) {
                                var row =
                                        item.row;
                                return (
                                        row[0] ||
                                        row[1] ||
                                        row[2] ||
                                        row[3] ||
                                        row[4]
                                );
                        }
                )
                .map(
                        function (item) {
                                var row =
                                        item.row;
                                return {
                                        rowNumber:
                                                        item.rowNumber,
                                        type:
                                                String(
                                                        row[0] ||
                                                                ""
                                                ).trim(),
                                        category:
                                                String(
                                                        row[1] ||
                                                                ""
                                                ).trim(),
                                        amount:
                                                Number(
                                                        row[2] ||
                                                                0
                                                ),
                                        date:
                                                String(
                                                        item.displayDate ||
                                                                ""
                                                ).trim(),
                                        description:
                                                String(
                                                        row[4] ||
                                                                ""
                                                ).trim()
                                };
                        }
                );
}

function financeFormatDate_(
        value
) {
        if (
                Object.prototype
                        .toString
                        .call(value) ===
                "[object Date]"
        ) {
                return Utilities
                        .formatDate(
                                value,
                                Session
                                        .getScriptTimeZone(),
                                "yyyy-MM-dd"
                        );
        }

        return String(
                value || ""
        ).substring(
                0,
                10
        );
}


function financeMonthKey_(
        value
) {
        return String(
                value ||
                        ""
        ).trim();
}

function financeHebrewMonthLabel_(
        value
) {
        var text =
                String(
                        value ||
                        ""
                ).trim();

        /*
         * אם התקבל כבר טקסט עברי,
         * מציגים אותו כפי שהוא.
         */
        if (
                text.indexOf(
                        "-"
                ) === -1
        ) {
                return text;
        }

        var parts =
                text.split(
                        "-"
                );

        if (
                parts.length < 2
        ) {
                return text;
        }

        var hebrewYear =
                Number(
                        parts[0]
                );

        var monthNumber =
                Number(
                        parts[1]
                );

        if (
                !hebrewYear ||
                !monthNumber
        ) {
                return text;
        }

        var monthName =
                financeHebrewMonthName_(
                        monthNumber
                );

        var yearName =
                financeHebrewYearText_(
                        hebrewYear
                );

        if (
                !monthName ||
                !yearName
        ) {
                return text;
        }

        return (
                monthName +
                " " +
                yearName
        );
}


function financeHebrewYearText_(
        year
) {
        var hebrewYear =
                Number(
                        year
                );

        if (
                hebrewYear < 5000
        ) {
                hebrewYear += 5000;
        }

        var shortYear =
                hebrewYear -
                5000;

        var hundreds =
                Math.floor(
                        shortYear /
                        100
                ) *
                100;

        var remainder =
                shortYear %
                100;

        var hundredsMap =
                {
                        100: "ק",
                        200: "ר",
                        300: "ש",
                        400: "ת",
                        500: "תק",
                        600: "תר",
                        700: "תש",
                        800: "תת",
                        900: "תתק"
                };

        var tensMap =
                {
                        10: "י",
                        20: "כ",
                        30: "ל",
                        40: "מ",
                        50: "נ",
                        60: "ס",
                        70: "ע",
                        80: "פ",
                        90: "צ"
                };

        var unitsMap =
                [
                        "",
                        "א",
                        "ב",
                        "ג",
                        "ד",
                        "ה",
                        "ו",
                        "ז",
                        "ח",
                        "ט"
                ];

        var result =
                hundredsMap[
                        hundreds
                ] ||
                "";

        if (
                remainder === 15
        ) {
                result +=
                        "טו";
        } else if (
                remainder === 16
        ) {
                result +=
                        "טז";
        } else {
                result +=
                        tensMap[
                                Math.floor(
                                        remainder /
                                        10
                                ) *
                                10
                        ] ||
                        "";

                result +=
                        unitsMap[
                                remainder %
                                10
                        ] ||
                        "";
        }

        if (
                result.length === 1
        ) {
                return (
                        result +
                        "׳"
                );
        }

        return (
                result.slice(
                        0,
                        -1
                ) +
                "״" +
                result.slice(
                        -1
                )
        );
}

function financeDateObject_(
        value
) {
        var text =
                String(
                        value || ""
                ).substring(
                        0,
                        10
                );

        var parts =
                text.split(
                        "-"
                );

        if (
                parts.length !== 3
        ) {
                return null;
        }

        var year =
                Number(
                        parts[0]
                );

        var month =
                Number(
                        parts[1]
                );

        var day =
                Number(
                        parts[2]
                );

        if (
                !year ||
                !month ||
                !day
        ) {
                return null;
        }

        return new Date(
                year,
                month - 1,
                day,
                12,
                0,
                0
        );
}
function financeHebrewMonthKey_(
        value
) {
        var text =
                String(
                        value ||
                        ""
                )
                .trim()
                .replace(
                        /״|״|"/g,
                        ""
                );

        var parts =
                text.split(
                        /\s+/
                );

        if (
                parts.length < 2
        ) {
                return "";
        }

        var month =
                parts[0];

        var yearText =
                parts
                        .slice(
                                1
                        )
                        .join(
                                ""
                        );

        var monthNumber =
                financeHebrewMonthNumber_(
                        month
                );

        var year =
                financeHebrewYearNumber_(
                        yearText
                );

        if (
                !monthNumber ||
                !year
        ) {
                return "";
        }

        return (
                String(
                        year
                ) +
                "-" +
                String(
                        monthNumber
                ).padStart(
                        2,
                        "0"
                )
        );
}


function financeHebrewMonthNumber_(
        value
) {
        var months =
                {
                        "תשרי": 1,
                        "חשון": 2,
                        "חשוון": 2,
                        "כסלו": 3,
                        "טבת": 4,
                        "שבט": 5,
                        "אדר": 6,
                        "אדר א": 6,
                        "אדר ב": 7,
                        "ניסן": 8,
                        "אייר": 9,
                        "סיון": 10,
                        "סיוון": 10,
                        "תמוז": 11,
                        "אב": 12,
                        "אלול": 13
                };

        return months[
                String(
                        value ||
                        ""
                ).trim()
        ] || 0;
}


function financeHebrewYearNumber_(
        value
) {
        var text =
                String(
                        value ||
                        ""
                )
                .trim()
                .replace(
                        /׳|״|"/g,
                        ""
                );

        if (
                /^\d+$/.test(
                        text
                )
        ) {
                return Number(
                        text
                );
        }

        var values =
                {
                        "א": 1,
                        "ב": 2,
                        "ג": 3,
                        "ד": 4,
                        "ה": 5,
                        "ו": 6,
                        "ז": 7,
                        "ח": 8,
                        "ט": 9,
                        "י": 10,
                        "כ": 20,
                        "ך": 20,
                        "ל": 30,
                        "מ": 40,
                        "ם": 40,
                        "נ": 50,
                        "ן": 50,
                        "ס": 60,
                        "ע": 70,
                        "פ": 80,
                        "ף": 80,
                        "צ": 90,
                        "ץ": 90,
                        "ק": 100,
                        "ר": 200,
                        "ש": 300,
                        "ת": 400
                };

        var total =
                0;

        for (
                var i = 0;
                i < text.length;
                i++
        ) {
                total +=
                        values[
                                text[i]
                        ] || 0;
        }

        if (
                total > 0 &&
                total < 1000
        ) {
                total += 5000;
        }

        return total;
}




function financeHebrewKeyLabel_(
        key
) {
        var parts =
                String(
                        key
                ).split(
                        "-"
                );

        return (
                financeHebrewMonthName_(
                        Number(
                                parts[1]
                        )
                ) +
                " " +
                financeHebrewYearText_(
                        Number(
                                parts[0]
                        )
                )
        );
}

function financeHebrewMonthName_(
        month
) {
        var names =
                [
                        "",
                        "תשרי",
                        "חשון",
                        "כסלו",
                        "טבת",
                        "שבט",
                        "אדר",
                        "אדר ב",
                        "ניסן",
                        "אייר",
                        "סיון",
                        "תמוז",
                        "אב",
                        "אלול"
                ];

        return (
                names[
                        Number(
                                month
                        )
                ] ||
                ""
        );
}


function financeHebrewYearText_(
        year
) {
        var hebrewYear =
                Number(
                        year
                );

        if (
                hebrewYear < 1000
        ) {
                hebrewYear += 5000;
        }

        var shortYear =
                hebrewYear -
                5000;

        var hundreds =
                Math.floor(
                        shortYear /
                        100
                ) *
                100;

        var remainder =
                shortYear %
                100;

        var hundredsMap =
                {
                        100: "ק",
                        200: "ר",
                        300: "ש",
                        400: "ת",
                        500: "תק",
                        600: "תר",
                        700: "תש",
                        800: "תת",
                        900: "תתק"
                };

        var tensMap =
                {
                        10: "י",
                        20: "כ",
                        30: "ל",
                        40: "מ",
                        50: "נ",
                        60: "ס",
                        70: "ע",
                        80: "פ",
                        90: "צ"
                };

        var unitsMap =
                [
                        "",
                        "א",
                        "ב",
                        "ג",
                        "ד",
                        "ה",
                        "ו",
                        "ז",
                        "ח",
                        "ט"
                ];

        var result =
                hundredsMap[
                        hundreds
                ] || "";

        if (
                remainder === 15
        ) {
                result += "טו";
        } else if (
                remainder === 16
        ) {
                result += "טז";
        } else {
                result +=
                        tensMap[
                                Math.floor(
                                        remainder /
                                        10
                                ) *
                                10
                        ] || "";

                result +=
                        unitsMap[
                                remainder %
                                10
                        ] || "";
        }

        if (
                result.length === 1
        ) {
                return result +
                        "׳";
        }

        return (
                result.slice(
                        0,
                        -1
                ) +
                "״" +
                result.slice(
                        -1
                )
        );
}

/* =====================================================
   קריאת ההגדרות מהגיליון
   ===================================================== */

function getYemotExtensionSchema() {
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    let sheet = ss.getSheetByName(YEMOT_SETTINGS_SHEET);

    if (!sheet) {
        setupYemotSettingsSheet();
        sheet = ss.getSheetByName(YEMOT_SETTINGS_SHEET);
    }

    const lastRow = sheet.getLastRow();

    if (lastRow < 2) {
        return [];
    }

    /*
     * 16 עמודות:
     * A עד P
     */
    const rows = sheet
        .getRange(2, 1, lastRow - 1, 16)
        .getDisplayValues();

    const result = [];

    let currentHebrewName = "";
    let currentExtType = "";

    rows.forEach(function(row) {
        const hebrewName = String(row[0] || "").trim();
        const extType = String(row[1] || "").trim();

        const key = String(row[2] || "").trim();
        const description = String(row[3] || "").trim();

        const requiredValue = String(row[4] || "")
            .trim()
            .toLowerCase();

        const condition = String(row[5] || "").trim();

        /*
         * תמיכה בתאים ממוזגים:
         * רק השורה הראשונה מכילה ערך,
         * לכן שומרים את הערך האחרון.
         */
        if (hebrewName) {
            currentHebrewName = hebrewName;
        }

        if (extType) {
            currentExtType = extType;
        }

        /*
         * שורה ללא מפתח אינה שדה
         */
        if (!key) {
            return;
        }

        const options = getYemotOptionsFromRow(row);

        result.push({
            hebrewName: currentHebrewName,
            extType: currentExtType,
            key: key,
            description: description,
            required: requiredValue === "v",
            condition: condition,
            options: options
        });
    });

    return result;
}


/* =====================================================
   קריאת אפשרויות G/H, I/J, K/L וכו׳
   ===================================================== */

function getYemotOptionsFromRow(row) {
    const options = [];
    const seenValues = {};

    /*
     * עמודה G היא אינדקס 6
     */
    for (let index = 6; index < row.length; index += 2) {
        const displayValue = String(row[index] || "").trim();
        const technicalValue = String(row[index + 1] || "").trim();

        /*
         * זוג לא שלם אינו אפשרות
         */
        if (!displayValue || !technicalValue) {
            continue;
        }

        /*
         * מחיקת כפילויות לפי הערך הטכני
         */
        if (seenValues[technicalValue]) {
            continue;
        }

        seenValues[technicalValue] = true;

        options.push({
            label: displayValue,
            value: technicalValue
        });
    }

    return options;
}


/* =====================================================
   רשימת סוגי השלוחות
   ===================================================== */

function getYemotExtensionTypes() {
    const schema = getYemotExtensionSchema();

    const result = [];
    const seen = {};

    schema.forEach(function(field) {
        if (!field.extType) {
            return;
        }

        if (seen[field.extType]) {
            return;
        }

        seen[field.extType] = true;

        result.push({
            value: field.extType,
            label: field.hebrewName || field.extType
        });
    });

    return result;
}


/* =====================================================
   פונקציה אחת שה־HTML יקרא
   ===================================================== */

function loadYemotSchemaForClient() {
    return {
        schema: getYemotExtensionSchema(),
        types: getYemotExtensionTypes()
    };
}

function getTzintukSheetData() {
    var sheetName =
        "רשימת צינתוקים";

    var spreadsheet =
        SpreadsheetApp
            .getActiveSpreadsheet();

    var sheet =
        spreadsheet.getSheetByName(
            sheetName
        );

    if (!sheet) {
        throw new Error(
            "לא נמצא גיליון בשם: " +
            sheetName
        );
    }

    var lastRow =
        sheet.getLastRow();

    var lists = [];
    var callers = [];

    if (lastRow < 2) {
        return {
            lists: lists,
            callers: callers
        };
    }

    /*
     * עמודות A-B:
     * A — שם רשימת צינתוקים
     * B — מזהה רשימת צינתוקים
     *
     * עמודות C-D:
     * C — שם מספר משנה
     * D — מספר משנה
     *
     * שני הזוגות אינם קשורים לפי שורה.
     */

    var listRows =
        sheet
            .getRange(
                2,
                1,
                lastRow - 1,
                2
            )
            .getDisplayValues();

    var callerRows =
        sheet
            .getRange(
                2,
                3,
                lastRow - 1,
                2
            )
            .getDisplayValues();

    listRows.forEach(function(row) {
        var listLabel =
            String(
                row[0] || ""
            ).trim();

        var listValue =
            String(
                row[1] || ""
            ).trim();

        if (!listValue) {
            return;
        }

        lists.push({
            label:
                listLabel || listValue,
            value:
                listValue
        });
    });

    callerRows.forEach(function(row) {
        var callerLabel =
            String(
                row[0] || ""
            ).trim();

        var callerValue =
            String(
                row[1] || ""
            ).trim();

        if (!callerValue) {
            return;
        }

        callers.push({
            label:
                callerLabel || callerValue,
            value:
                callerValue
        });
    });

    return {
        lists: lists,
        callers: callers
    };
}

function getYemotToken() {
  var defaultToken = String(YEMOT_TOKEN || "").trim();

  try {
    var email =
      String(Session.getActiveUser().getEmail() || "")
        .trim()
        .toLowerCase();

    if (!email) {
      return defaultToken;
    }

    var spreadsheet =
      SpreadsheetApp.openById(
        "1RnipWrfvxJWoSuwt5NCojRh-slKZp1AFwmRuQl5vYCw"
      );
    var sheet =
      spreadsheet.getSheetByName("גישה");

    if (!sheet) {
      return defaultToken;
    }

    var lastRow = sheet.getLastRow();

    if (lastRow < 2) {
      return defaultToken;
    }

    var values =
      sheet
        .getRange(2, 1, lastRow - 1, 4)
        .getDisplayValues();

    for (var i = 0; i < values.length; i++) {
      var rowEmail =
        String(values[i][1] || "")
          .trim()
          .toLowerCase();

      if (rowEmail === email) {
        var userToken =
          String(values[i][3] || "").trim();

        return userToken || defaultToken;
      }
    }
  } catch (error) {
    return defaultToken;
  }

  return defaultToken;
}


function handleGetAdvertisementSettings_(callback) {
  try {
    return jsonp_(getAdvertisementSettings(), callback);
  } catch (error) {
    return jsonp_(
      {
        status: "error",
        message: String(error)
      },
      callback
    );
  }
}

function handleGetAccess_(callback) {
  try {
    var email =
      Session.getActiveUser().getEmail() || "";

    email = String(email).trim().toLowerCase();

    var spreadsheet =
      SpreadsheetApp.openById(
        "1RnipWrfvxJWoSuwt5NCojRh-slKZp1AFwmRuQl5vYCw"
      );
    var sheet =
      spreadsheet.getSheetByName("גישה");

    if (!sheet) {
      return jsonp_(
        {
          status: "error",
          message: "הגיליון גישה לא נמצא",
          email: email
        },
        callback
      );
    }

    var lastRow = sheet.getLastRow();

    if (lastRow < 2) {
      return jsonp_(
        {
          status: "success",
          found: false,
          name: "אורח",
          permissions: [],
          email: email,
          yemotToken: String(YEMOT_TOKEN || "").trim()
        },
        callback
      );
    }

    var values =
      sheet
        .getRange(2, 1, lastRow - 1, 4)
        .getDisplayValues();

    var found = false;
    var memberName = "אורח";
    var permissions = [];
    var yemotToken = String(YEMOT_TOKEN || "").trim();

    for (var i = 0; i < values.length; i++) {
      var rowEmail =
        String(values[i][1] || "")
          .trim()
          .toLowerCase();

      if (rowEmail === email && email) {
        found = true;
        memberName =
          String(values[i][0] || "").trim() ||
          "אורח";

        var rowToken =
          String(values[i][3] || "").trim();

        yemotToken = rowToken || yemotToken;

        permissions =
          String(values[i][2] || "")
            .split(",")
            .map(function(value) {
              return Number(String(value).trim());
            })
            .filter(function(value) {
              return (
                Number.isInteger(value) &&
                //עדכמה כפתורים מאושרים יהיה לדוגמא כאן מותר עד 100 כפתורים ולא יותר
                value >= 1 &&
                value <= 100
              );
            });

        break;
      }
    }

    return jsonp_(
      {
        status: "success",
        found: found,
        name: found ? memberName : "אורח",
        permissions: permissions,
        email: email,
        yemotToken: yemotToken
      },
      callback
    );
  } catch (error) {
    return jsonp_(
      {
        status: "error",
        message: String(error),
        found: false,
        name: "אורח",
        permissions: []
      },
      callback
    );
  }
}

//אזור אישי

function getPersonalAreaData() {
        var email =
                String(Session.getActiveUser().getEmail() || "")
                        .trim()
                        .toLowerCase();

        if (!email) {
                throw new Error(
                        "לא ניתן לזהות את כתובת המייל של המשתמש."
                );
        }

        var spreadsheet =
                SpreadsheetApp.getActiveSpreadsheet();

        var accessSheet =
                spreadsheet.getSheetByName("גישה");

        var mainSheet =
                spreadsheet.getSheetByName("ראשי");

        if (!accessSheet) {
                throw new Error('הגיליון "גישה" לא נמצא.');
        }

        if (!mainSheet) {
                throw new Error('הגיליון "ראשי" לא נמצא.');
        }

        var accessLastRow =
                Math.max(accessSheet.getLastRow(), 1);

        var accessValues =
                accessSheet
                        .getRange(
                                1,
                                1,
                                accessLastRow,
                                2
                        )
                        .getDisplayValues();

        var accessName = "";

        for (var i = 0; i < accessValues.length; i++) {
                var accessEmail =
                        normalizeText(accessValues[i][1]);

                if (accessEmail === email) {
                        accessName =
                                String(
                                        accessValues[i][0] || ""
                                ).trim();

                        break;
                }
        }

        if (!accessName) {
                throw new Error(
                        "כתובת המייל אינה קיימת בגיליון גישה."
                );
        }

        var nameParts =
                splitFullName(accessName);

        var firstName =
                nameParts.firstName;

        var lastName =
                nameParts.lastName;

        var mainLastRow =
                Math.max(mainSheet.getLastRow(), 1);

        var mainValues =
                mainSheet
                        .getRange(
                                1,
                                1,
                                mainLastRow,
                                16
                        )
                        .getDisplayValues();

        var foundRow = -1;

        for (var rowIndex = 1;
                rowIndex < mainValues.length;
                rowIndex++) {

                var mainFirstName =
                        normalizeText(
                                mainValues[rowIndex][1]
                        );

                var mainLastName =
                        normalizeText(
                                mainValues[rowIndex][2]
                        );

                if (
                        mainFirstName ===
                                normalizeText(firstName) &&
                        mainLastName ===
                                normalizeText(lastName)
                ) {
                        foundRow =
                                rowIndex + 1;

                        break;
                }
        }

        if (foundRow === -1) {
                throw new Error(
                        "לא נמצאו פרטי המשתמש בגיליון ראשי."
                );
        }

        var row =
                mainValues[foundRow - 1];

        var companyData =
                getCompanyMembersByName(
                        firstName,
                        lastName
                );

        return {
                success: true,
                firstName: row[1] || firstName,
                lastName: row[2] || lastName,
                fatherName: row[4] || "",
                fatherInLawName: row[5] || "",
                address: row[6] || "",
                buildingNumber: row[7] || "",
                apartmentNumber: row[8] || "",
                mobile: row[10] || "",
                homePhone: row[11] || "",
                identityNumber: row[12] || "",
                yeshiva: row[14] || "",
                email: email,
                companyExists: companyData.exists,
                companyMembers: companyData.members,
                standingOrder: getPersonalStandingOrderData_(
                        spreadsheet,
                        firstName,
                        lastName
                )
        };
}

function getPersonalStandingOrderData_(spreadsheet, firstName, lastName) {
        var sheet =
                spreadsheet.getSheetByName("הוראות קבע");

        if (!sheet) {
                return {
                        exists: false,
                        hasStandingOrder: false,
                        collectionDay: "",
                        paymentAmount: "",
                        paymentType: "",
                        months: []
                };
        }

        var lastRow = Math.max(sheet.getLastRow(), 1);
        var lastColumn = Math.max(sheet.getLastColumn(), 8);
        var values = sheet
                .getRange(1, 1, lastRow, lastColumn)
                .getDisplayValues();

        if (values.length < 3) {
                return {
                        exists: false,
                        hasStandingOrder: false,
                        collectionDay: "",
                        paymentAmount: "",
                        paymentType: "",
                        months: []
                };
        }

        var yearRow = values[0];
        var monthRow = values[1];
        var months = [];
        var currentYear = "";

        for (var columnIndex = 8; columnIndex < lastColumn; columnIndex++) {
                var year = String(yearRow[columnIndex] || "").trim();
                var month = String(monthRow[columnIndex] || "").trim();

                if (year) {
                        currentYear = year;
                }

                if (!month || !currentYear) {
                        continue;
                }

                months.push({
                        column: columnIndex + 1,
                        month: month,
                        year: currentYear,
                        name: month + " " + currentYear
                });
        }

        var targetFirst = normalizeText(firstName);
        var targetLast = normalizeText(lastName);
        var found = null;

        for (var rowIndex = 2; rowIndex < values.length; rowIndex++) {
                var row = values[rowIndex];

                if (
                        normalizeText(row[1]) === targetFirst &&
                        normalizeText(row[2]) === targetLast
                ) {
                        found = row;
                        break;
                }
        }

        if (!found) {
                return {
                        exists: false,
                        hasStandingOrder: false,
                        collectionDay: "",
                        paymentAmount: "",
                        paymentType: "",
                        months: []
                };
        }

        return {
                exists: true,
                hasStandingOrder:
                        String(found[4] || "").trim().toUpperCase() === "V",
                paymentType: found[5] || "",
                collectionDay: found[6] || "",
                paymentAmount: found[7] || "",
                months: months.map(function(month) {
                        return {
                                column: month.column,
                                name: month.name,
                                month: month.month,
                                year: month.year,
                                status: found[month.column - 1] || ""
                        };
                })
        };
}

function sendPersonalStandingOrderChangeRequest(data) {
        if (!data) {
                throw new Error("לא התקבלו נתוני הוראת הקבע.");
        }

        var email =
                String(Session.getActiveUser().getEmail() || "")
                        .trim()
                        .toLowerCase();

        if (!email) {
                throw new Error("לא ניתן לזהות את כתובת המייל.");
        }

        var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
        var accessSheet = spreadsheet.getSheetByName("גישה");

        if (!accessSheet) {
                throw new Error('הגיליון "גישה" לא נמצא.');
        }

        var identity = findUserIdentity(accessSheet, email);
        var nameParts = splitFullName(identity.name);
        var current = getPersonalStandingOrderData_(
                spreadsheet,
                nameParts.firstName,
                nameParts.lastName
        );

        if (!current.exists) {
                throw new Error("לא נמצאה הוראת הקבע של המשתמש.");
        }

        var requested = {
                collectionDay: String(data.collectionDay || "").trim(),
                paymentAmount: String(data.paymentAmount || "").trim(),
                paymentType: String(data.paymentType || "").trim()
        };

        if (!requested.collectionDay || !requested.paymentAmount || !requested.paymentType) {
                throw new Error("יש למלא יום חיוב, סכום חיוב ואופן התשלום.");
        }

        var changes = [];

        if (requested.collectionDay !== String(current.collectionDay || "").trim()) {
                changes.push("יום חיוב: " + current.collectionDay + " → " + requested.collectionDay);
        }
        if (requested.paymentAmount !== String(current.paymentAmount || "").trim()) {
                changes.push("סכום חיוב: " + current.paymentAmount + " → " + requested.paymentAmount);
        }
        if (requested.paymentType !== String(current.paymentType || "").trim()) {
                changes.push("אופן התשלום: " + current.paymentType + " → " + requested.paymentType);
        }

        if (!changes.length) {
                return { success: true, changed: false };
        }

        var subject =
                "בקשת שינוי הוראת קבע - " +
                nameParts.firstName + " " +
                nameParts.lastName;

        var body =
                "בקשה לשינוי פרטי הוראת קבע\n\n" +
                "שם: " + nameParts.firstName + " " + nameParts.lastName + "\n" +
                "מייל: " + email + "\n\n" +
                "השינויים המבוקשים:\n" +
                changes.join("\n") +
                "\n\nהבקשה נשלחה מאזור אישי ואינה משנה את הגיליון באופן אוטומטי.";

        MailApp.sendEmail(
                "SH0548534047@GMAIL.COM",
                subject,
                body
        );

        return {
                success: true,
                changed: true,
                count: changes.length
        };
}

function sendPersonalChangeRequest(data) {
        if (!data) {
                throw new Error("לא התקבלו נתונים.");
        }

        var email =
                String(Session.getActiveUser().getEmail() || "")
                        .trim()
                        .toLowerCase();

        if (!email) {
                throw new Error(
                        "לא ניתן לזהות את כתובת המייל."
                );
        }

        var spreadsheet =
                SpreadsheetApp.getActiveSpreadsheet();

        var accessSheet =
                spreadsheet.getSheetByName("גישה");

        var mainSheet =
                spreadsheet.getSheetByName("ראשי");

        if (!accessSheet || !mainSheet) {
                throw new Error(
                        "הגיליון גישה או ראשי לא נמצא."
                );
        }

        var identity =
                findUserIdentity(
                        accessSheet,
                        email
                );

        var nameParts =
                splitFullName(identity.name);

        var firstName =
                nameParts.firstName;

        var lastName =
                nameParts.lastName;

        var mainLastRow =
                Math.max(mainSheet.getLastRow(), 1);

        var mainValues =
                mainSheet
                        .getRange(
                                1,
                                1,
                                mainLastRow,
                                16
                        )
                        .getDisplayValues();

        var foundRow = -1;

        for (var rowIndex = 1;
                rowIndex < mainValues.length;
                rowIndex++) {

                if (
                        normalizeText(
                                mainValues[rowIndex][1]
                        ) === normalizeText(firstName) &&
                        normalizeText(
                                mainValues[rowIndex][2]
                        ) === normalizeText(lastName)
                ) {
                        foundRow =
                                rowIndex + 1;

                        break;
                }
        }

        if (foundRow === -1) {
                throw new Error(
                        "לא נמצאה שורת המשתמש בגיליון ראשי."
                );
        }

        var oldRow =
                mainValues[foundRow - 1];

        var fields = [
                {
                        key: "firstName",
                        title: "שם פרטי",
                        column: 2
                },
                {
                        key: "lastName",
                        title: "שם משפחה",
                        column: 3
                },
                {
                        key: "fatherName",
                        title: "שם האב",
                        column: 5
                },
                {
                        key: "fatherInLawName",
                        title: "שם החותן",
                        column: 6
                },
                {
                        key: "address",
                        title: "כתובת",
                        column: 7
                },
                {
                        key: "buildingNumber",
                        title: "מספר בניין",
                        column: 8
                },
                {
                        key: "apartmentNumber",
                        title: "מספר דירה",
                        column: 9
                },
                {
                        key: "mobile",
                        title: "נייד",
                        column: 11
                },
                {
                        key: "homePhone",
                        title: "בית",
                        column: 12
                },
                {
                        key: "identityNumber",
                        title: "תעודת זהות",
                        column: 13
                },
                {
                        key: "yeshiva",
                        title: "מישיבת",
                        column: 15
                },
                {
                        key: "email",
                        title: "מייל",
                        column: 16
                }
        ];

        var changes = [];

        fields.forEach(function(field) {
                var oldValue =
                        String(
                                oldRow[field.column - 1] || ""
                        ).trim();

                var newValue =
                        String(
                                data[field.key] || ""
                        ).trim();

                if (oldValue !== newValue) {
                        changes.push(
                                field.title +
                                ": " +
                                oldValue +
                                " -> " +
                                newValue
                        );
                }
        });

        if (changes.length === 0) {
                return {
                        success: true,
                        changed: false
                };
        }

        var body =
                "פרטי בקשת עדכון:" +
                "\n\n" +
                "שם: " +
                firstName +
                " " +
                lastName +
                "\n" +
                "מייל המשתמש: " +
                email +
                "\n\n" +
                "השדות ששונו בלבד:" +
                "\n" +
                changes.join("\n");

        MailApp.sendEmail({
                to: "SH0548534047@GMAIL.COM",
                subject:
                        "בקשת שינוי פרטים אישיים - " +
                        firstName +
                        " " +
                        lastName,
                body: body
        });

        return {
                success: true,
                changed: true,
                count: changes.length
        };
}

function findUserIdentity(accessSheet, email) {
        var lastRow =
                Math.max(accessSheet.getLastRow(), 1);

        var values =
                accessSheet
                        .getRange(
                                1,
                                1,
                                lastRow,
                                2
                        )
                        .getDisplayValues();

        for (var i = 0; i < values.length; i++) {
                var rowEmail =
                        normalizeText(values[i][1]);

                if (rowEmail === email) {
                        var name =
                                String(
                                        values[i][0] || ""
                                ).trim();

                        if (!name) {
                                throw new Error(
                                        "לא נמצא שם בעמודה A בגיליון גישה."
                                );
                        }

                        return {
                                name: name,
                                email: email
                        };
                }
        }

        throw new Error(
                "המייל אינו מופיע בעמודה B בגיליון גישה."
        );
}

function setCompanyAmbassador(companyNumber, sheetRow, promote) {
    var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = spreadsheet.getSheetByName("חברות");

    if (!sheet) {
        throw new Error('הגיליון "חברות" לא נמצא.');
    }

    var rowNumber = Number(sheetRow);
    var companyText = String(companyNumber || "").trim();

    if (!Number.isInteger(rowNumber) || rowNumber < 2) {
        throw new Error("שורת החבר אינה תקינה.");
    }

    var memberCompany =
        String(sheet.getRange(rowNumber, 4).getDisplayValue() || "").trim();

    if (memberCompany !== companyText) {
        throw new Error("החבר אינו משויך לחברה שנבחרה.");
    }

    var firstName =
        String(sheet.getRange(rowNumber, 1).getDisplayValue() || "").trim();

    var lastName =
        String(sheet.getRange(rowNumber, 2).getDisplayValue() || "").trim();

    var fullName =
        firstName + (lastName ? " " + lastName : "");

    if (!fullName) {
        throw new Error("לא נמצא שם לחבר שנבחר.");
    }

    var lastColumn = Math.max(sheet.getLastColumn(), 6);

    var headers =
        sheet.getRange(1, 1, 1, lastColumn).getDisplayValues()[0];

    var companyColumn = 0;

    for (var i = 5; i < headers.length; i++) {
        if (String(headers[i] || "").trim() === companyText) {
            companyColumn = i + 1;
            break;
        }
    }

    if (!companyColumn) {
        throw new Error("עמודת החברה לא נמצאה.");
    }

    var ambassadorCell = sheet.getRange(2, companyColumn);

    if (promote === true) {
        var currentAmbassador =
            String(ambassadorCell.getDisplayValue() || "").trim();

        if (currentAmbassador && currentAmbassador !== fullName) {
            throw new Error("כבר קיים שגריר לחברה זו. יש להסיר אותו תחילה.");
        }

        ambassadorCell.setValue(fullName);

    } else {
        var savedAmbassador =
            String(ambassadorCell.getDisplayValue() || "").trim();

        if (savedAmbassador !== fullName) {
            throw new Error("החבר שנבחר אינו השגריר הנוכחי.");
        }

        ambassadorCell.clearContent();
    }

    return {
        success: true,
        companyNumber: companyText,
        name: fullName,
        ambassador: promote === true
    };
}

function getCompanyMembersByName(firstName, lastName) {
        var spreadsheet =
                SpreadsheetApp.getActiveSpreadsheet();

        var companySheet =
                spreadsheet.getSheetByName("חברות");

        if (!companySheet) {
                throw new Error(
                        'הגיליון "חברות" לא נמצא.'
                );
        }

        var lastRow =
                Math.max(companySheet.getLastRow(), 1);

        var lastColumn =
                Math.max(companySheet.getLastColumn(), 6);

        var values =
                companySheet
                        .getRange(
                                1,
                                1,
                                lastRow,
                                lastColumn
                        )
                        .getDisplayValues();

        var companyNumber = "";

        for (var rowIndex = 1;
                rowIndex < values.length;
                rowIndex++) {

                var rowFirstName =
                        normalizeText(
                                values[rowIndex][0]
                        );

                var rowLastName =
                        normalizeText(
                                values[rowIndex][1]
                        );

                if (
                        rowFirstName ===
                                normalizeText(firstName) &&
                        rowLastName ===
                                normalizeText(lastName)
                ) {
                        companyNumber =
                                String(
                                        values[rowIndex][3] || ""
                                ).trim();

                        break;
                }
        }

        if (!companyNumber) {
                return {
                        exists: false,
                        members: []
                };
        }

        var companyColumn = -1;

        for (var columnIndex = 5;
                columnIndex < values[0].length;
                columnIndex++) {

                var header =
                        String(
                                values[0][columnIndex] || ""
                        ).trim();

                if (header === companyNumber) {
                        companyColumn =
                                columnIndex;

                        break;
                }
        }

        if (companyColumn === -1) {
                return {
                        exists: true,
                        members: []
                };
        }

        var members = [];

        for (var memberRow = 1;
                memberRow < values.length;
                memberRow++) {

                var member =
                        String(
                                values[memberRow][companyColumn] || ""
                        ).trim();

                if (member !== "") {
                        members.push(member);
                }
        }

        return {
                exists: true,
                members: members
        };
}

function normalizeText(value) {
        return String(value || "")
                .replace(/\s+/g, " ")
                .trim()
                .toLowerCase();
}

function splitFullName(fullName) {
        var parts =
                String(fullName || "")
                        .trim()
                        .split(/\s+/);

        if (parts.length < 2) {
                throw new Error(
                        "השם בגיליון גישה חייב להכיל לפחות שתי מילים."
                );
        }

        return {
                firstName: parts.slice(0, -1).join(" "),
                lastName: parts[parts.length - 1]
        };
}

//שליחת מייל

function sendMailToServer(
        to,
        subject,
        senderName,
        body,
        isPublic
) {
        var userEmail =
                String(
                        Session.getActiveUser().getEmail() || ""
                )
                        .trim()
                        .toLowerCase();

        if (!userEmail) {
                throw new Error(
                        "לא ניתן לזהות את המייל של המשתמש המחובר."
                );
        }

        var spreadsheet =
                SpreadsheetApp.getActiveSpreadsheet();

        var accessSheet =
                spreadsheet.getSheetByName("גישה");

        if (!accessSheet) {
                throw new Error(
                        'הגיליון "גישה" לא נמצא.'
                );
        }

        var lastRow =
                Math.max(
                        accessSheet.getLastRow(),
                        1
                );

        var values =
                accessSheet
                        .getRange(
                                1,
                                1,
                                lastRow,
                                2
                        )
                        .getDisplayValues();

        var realSenderName = "";

        for (
                var i = 0;
                i < values.length;
                i++
        ) {
                var sheetEmail =
                        String(
                                values[i][1] || ""
                        )
                                .trim()
                                .toLowerCase();

                if (sheetEmail === userEmail) {
                        realSenderName =
                                String(
                                        values[i][0] || ""
                                ).trim();

                        break;
                }
        }

        if (!realSenderName) {
                throw new Error(
                        "לא נמצא שם למייל בגיליון גישה."
                );
        }

        var publicText =
                String(isPublic || "false") === "true"
                        ? "כן"
                        : "לא";

        var cleanSubject =
                String(subject || "").trim();

        var mailSubject =
                "אתר הקבוצה - " +
                realSenderName;

        var displayedSubject =
                "הודעה מאתר הקבוצה: בנושא " +
                cleanSubject;

        var safeBody =
                escapeMailHtml(body)
                        .replace(/\n/g, "<br>");

        var htmlBody =
                "<div dir='rtl' style='" +
                        "font-family:Arial,sans-serif;" +
                        "max-width:650px;" +
                        "margin:0 auto;" +
                        "padding:25px;" +
                        "text-align:center;" +
                        "color:#222;" +
                "'>" +

                        "<h2 style='" +
                                "margin:0 0 20px;" +
                                "padding-bottom:14px;" +
                                "color:#996515;" +
                                "border-bottom:2px solid #D4AF37;" +
                        "'>" +
                                "אתר הקבוצה - " +
                                escapeMailHtml(realSenderName) +
                        "</h2>" +

                        "<div style='" +
                                "margin-bottom:18px;" +
                                "font-size:19px;" +
                                "font-weight:bold;" +
                                "color:#996515;" +
                        "'>" +
                                "מערכת אחים ורעים" +
                        "</div>" +

                        "<div style='" +
                                "margin-bottom:18px;" +
                                "font-weight:bold;" +
                        "'>" +
                                "מאת: " +
                                escapeMailHtml(realSenderName) +
                        "</div>" +

                        "<div style='" +
                                "margin-bottom:22px;" +
                                "font-weight:bold;" +
                        "'>" +
                                "נושא: " +
                                escapeMailHtml(displayedSubject) +
                        "</div>" +

                        "<div style='" +
                                "padding:18px;" +
                                "background:#fffdf4;" +
                                "border:1px solid #D4AF37;" +
                                "border-radius:8px;" +
                        "'>" +

                                "<div style='" +
                                        "margin-bottom:12px;" +
                                        "font-size:17px;" +
                                        "font-weight:bold;" +
                                "'>" +
                                        "גוף ההודעה:" +
                                "</div>" +

                                "<div style='" +
                                        "line-height:1.8;" +
                                        "font-weight:bold;" +
                                "'>" +
                                        safeBody +
                                "</div>" +

                        "</div>" +

                        "<div style='" +
                                "margin-top:22px;" +
                                "font-size:12px;" +
                                "color:#888;" +
                        "'>" +
                                "נשלח דרך מערכת אחים ורעים" +
                        "</div>" +

                "</div>";

        var plainBody =
                "אתר הקבוצה - " +
                realSenderName +
                "\n\n" +
                "נושא:\n" +
                displayedSubject +
                "\n\n" +
                "מערכת אחים ורעים\n" +
                "מאת: " +
                realSenderName +
                "\n" +
                "נושא: " +
                displayedSubject +
                "\n\n" +
                "גוף ההודעה:\n" +
                body;

        var senderDisplayName =
                "אתר הקבוצה - " +
                realSenderName;

        MailApp.sendEmail({
                to: String(to || "").trim(),
                subject: mailSubject,
                body: plainBody,
                htmlBody: htmlBody,
                name: senderDisplayName
        });

        return {
                status: "success",
                senderName: realSenderName,
                publicText: publicText
        };
}

function escapeMailHtml(value) {
        return String(value || "")
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#39;");
}

//שליחת תגובות

function sendNewsletterComment(publish, comment) {
        var currentEmail =
                String(
                        Session.getActiveUser().getEmail() || ""
                )
                        .trim()
                        .toLowerCase();

        if (!currentEmail) {
                throw new Error(
                        "לא ניתן לזהות את כתובת המייל."
                );
        }

        var spreadsheet =
                SpreadsheetApp.getActiveSpreadsheet();

        var accessSheet =
                spreadsheet.getSheetByName("גישה");

        if (!accessSheet) {
                throw new Error(
                        'הגיליון "גישה" לא נמצא.'
                );
        }

        var lastRow =
                Math.max(
                        accessSheet.getLastRow(),
                        1
                );

        var values =
                accessSheet
                        .getRange(
                                1,
                                1,
                                lastRow,
                                2
                        )
                        .getDisplayValues();

        var senderName = "";

        for (
                var i = 0;
                i < values.length;
                i++
        ) {
                var sheetEmail =
                        String(
                                values[i][1] || ""
                        )
                                .trim()
                                .toLowerCase();

                if (sheetEmail === currentEmail) {
                        senderName =
                                String(
                                        values[i][0] || ""
                                ).trim();

                        break;
                }
        }

        if (!senderName) {
                throw new Error(
                        "לא נמצא שם מתאים למייל בגיליון גישה."
                );
        }

        var isPublished =
                String(publish) === "true";

        var publicationText =
                isPublished
                        ? "תגובה לפרסום"
                        : "תגובה ללא פרסום";

        var cleanComment =
                String(comment || "").trim();

        var mailSubject =
                "תגובה לעלון - " +
                senderName;

        var safeName =
                escapeMailHtml(senderName);

        var safeComment =
                escapeMailHtml(cleanComment)
                        .replace(/\n/g, "<br>");

        var htmlBody =
                "<div dir='rtl' style='" +
                        "font-family:Arial,sans-serif;" +
                        "max-width:650px;" +
                        "margin:0 auto;" +
                        "padding:25px;" +
                        "text-align:center;" +
                        "color:#222;" +
                "'>" +

                        "<div style='" +
                                "padding-bottom:15px;" +
                                "margin-bottom:20px;" +
                                "border-bottom:2px solid #D4AF37;" +
                        "'>" +

                                "<h2 style='" +
                                        "margin:0;" +
                                        "color:#996515;" +
                                "'>" +
                                        "מערכת אחים ורעים" +
                                "</h2>" +

                        "</div>" +

                        "<div style='" +
                                "margin-bottom:20px;" +
                                "font-weight:bold;" +
                                "font-size:17px;" +
                        "'>" +
                                "הודעה מאת: " +
                                safeName +
                        "</div>" +

                        "<div style='" +
                                "margin-bottom:22px;" +
                                "font-weight:bold;" +
                                "font-size:16px;" +
                        "'>" +
                                "בנושא: " +
                                publicationText +
                        "</div>" +

                        "<div style='" +
                                "padding:18px;" +
                                "background:#fffdf4;" +
                                "border:1px solid #D4AF37;" +
                                "border-radius:8px;" +
                                "text-align:right;" +
                        "'>" +

                                "<div style='" +
                                        "margin-bottom:12px;" +
                                        "text-align:center;" +
                                        "font-size:17px;" +
                                        "font-weight:bold;" +
                                "'>" +
                                        "גוף התגובה:" +
                                "</div>" +

                                "<div style='" +
                                        "line-height:1.8;" +
                                        "font-weight:normal;" +
                                "'>" +
                                        safeComment +
                                "</div>" +

                        "</div>" +

                "</div>";

        var plainBody =
                "הודעה מאת: " +
                senderName +
                "\n\n" +
                "בנושא: " +
                publicationText +
                "\n\n" +
                "גוף התגובה:\n" +
                cleanComment;

        MailApp.sendEmail({
                to: "ad0534168918@gmail.com",
                subject: mailSubject,
                body: plainBody,
                htmlBody: htmlBody,
                name: mailSubject
        });


        return {
                success: true
        };
}

function getCompaniesData() {
    var spreadsheet =
        SpreadsheetApp.getActiveSpreadsheet();

    var sheet =
        spreadsheet.getSheetByName("חברות");

    if (!sheet) {
        throw new Error(
            'הגיליון "חברות" לא נמצא.'
        );
    }

    var lastRow =
        Math.max(sheet.getLastRow(), 1);

    var lastColumn =
        Math.max(sheet.getLastColumn(), 6);

    var values =
        sheet
            .getRange(
                1,
                1,
                lastRow,
                lastColumn
            )
            .getDisplayValues();

    var unassigned = [];

    /*
     * אברכים:
     * A = שם פרטי
     * B = שם משפחה
     * C = טלפון
     * D = מספר חברה
     */

    for (
        var rowIndex = 1;
        rowIndex < values.length;
        rowIndex++
    ) {
        var row =
            values[rowIndex];

        var firstName =
            String(row[0] || "").trim();

        var lastName =
            String(row[1] || "").trim();

        var companyNumber =
            String(row[3] || "").trim();

        if (
            firstName ||
            lastName
        ) {
            if (!companyNumber) {
                unassigned.push({
                    row: rowIndex + 1,
                    name:
                        firstName +
                        (
                            lastName
                                ? " " + lastName
                                : ""
                        )
                });
            }
        }
    }

    var companies = [];

    /*
     * מעמודה F והלאה:
     * שורה 1 = מספר החברה
     * מתחת = שמות החברים
     */

    for (
        var columnIndex = 5;
        columnIndex < lastColumn;
        columnIndex++
    ) {
        var companyHeader =
            String(
                values[0][columnIndex] || ""
            ).trim();

        if (!companyHeader) {
            continue;
        }

        var members = [];

        // שורה 2 מכילה את שם השגריר
        var ambassadorName =
            values.length > 1
                ? String(values[1][columnIndex] || "").trim()
                : "";

        var ambassador = null;
        var ambassadorRowFound = false;

        // כל חברי החברה נקראים מעמודה D
        for (
            var memberRow = 1;
            memberRow < values.length;
            memberRow++
        ) {
            var memberCompany =
                String(values[memberRow][3] || "").trim();

            if (memberCompany === companyHeader) {
                var memberFirstName =
                    String(values[memberRow][0] || "").trim();

                var memberLastName =
                    String(values[memberRow][1] || "").trim();

                var memberFullName =
                    memberFirstName +
                    (memberLastName ? " " + memberLastName : "");

                if (!memberFullName) continue;

                // השגריר נשמר גם ברשימת החברים,
                // אבל בתצוגה מציגים אותו בנפרד בלבד
                if (
                    ambassadorName &&
                    memberFullName === ambassadorName &&
                    !ambassadorRowFound
                ) {
                    ambassador = {
                        row: memberRow + 1,
                        name: memberFullName
                    };

                    ambassadorRowFound = true;
                    continue;
                }

                members.push({
                    row: memberRow + 1,
                    name: memberFullName
                });
            }
        }

        companies.push({
            number: companyHeader,
            ambassador: ambassador,
            members: members
        });
    }

    return {
        unassigned: unassigned,
        companies: companies
    };
}

function createCompanyForRows(
    selectedRows
) {
    if (
        !Array.isArray(selectedRows) ||
        selectedRows.length === 0
    ) {
        throw new Error(
            "לא נבחרו אנשים לחברה."
        );
    }

    var spreadsheet =
        SpreadsheetApp.getActiveSpreadsheet();

    var sheet =
        spreadsheet.getSheetByName("חברות");

    if (!sheet) {
        throw new Error(
            'הגיליון "חברות" לא נמצא.'
        );
    }

    var lastRow =
        Math.max(sheet.getLastRow(), 1);

    var lastColumn =
        Math.max(sheet.getLastColumn(), 6);

    var values =
        sheet
            .getRange(
                1,
                1,
                lastRow,
                lastColumn
            )
            .getDisplayValues();

    var highestCompanyNumber = 0;

    /*
     * בדיקה של עמודה D
     */

    for (
        var rowIndex = 1;
        rowIndex < values.length;
        rowIndex++
    ) {
        var numberFromD =
            Number(
                String(
                    values[rowIndex][3] || ""
                ).trim()
            );

        if (
            Number.isFinite(numberFromD) &&
            numberFromD > highestCompanyNumber
        ) {
            highestCompanyNumber =
                numberFromD;
        }
    }

    /*
     * בדיקה של הכותרות מעמודה F והלאה
     */

    for (
        var columnIndex = 5;
        columnIndex < lastColumn;
        columnIndex++
    ) {
        var numberFromHeader =
            Number(
                String(
                    values[0][columnIndex] || ""
                ).trim()
            );

        if (
            Number.isFinite(numberFromHeader) &&
            numberFromHeader > highestCompanyNumber
        ) {
            highestCompanyNumber =
                numberFromHeader;
        }
    }

    var newCompanyNumber =
        highestCompanyNumber + 1;

    /*
     * בדיקת השורות שנבחרו
     */

    var validRows = [];

    selectedRows.forEach(function(sheetRow) {
        var rowNumber =
            Number(sheetRow);

        if (
            !Number.isInteger(rowNumber) ||
            rowNumber < 2 ||
            rowNumber > lastRow
        ) {
            throw new Error(
                "נמצאה שורה לא תקינה."
            );
        }

        var existingCompany =
            String(
                sheet
                    .getRange(rowNumber, 4)
                    .getDisplayValue() || ""
            ).trim();

        if (existingCompany) {
            throw new Error(
                "אחד הנבחרים כבר משויך לחברה."
            );
        }

        validRows.push(rowNumber);
    });

    /*
     * מציאת עמודה לחברה החדשה.
     * אם קיימת עמודה ריקה — משתמשים בה.
     * אחרת מוסיפים עמודה חדשה מימין.
     */

    var targetColumn = 0;

    for (
        var companyColumnIndex = 5;
        companyColumnIndex < lastColumn;
        companyColumnIndex++
    ) {
        var header =
            String(
                values[0][companyColumnIndex] || ""
            ).trim();

        if (!header) {
            targetColumn =
                companyColumnIndex + 1;

            break;
        }
    }

    if (!targetColumn) {
        targetColumn =
            Math.max(lastColumn + 1, 6);
    }

    /*
     * כותרת החברה בשורה 1
     */

    sheet
        .getRange(1, targetColumn)
        .setValue(newCompanyNumber);

    // שורה 2 שמורה לשגריר
    sheet
        .getRange(2, targetColumn)
        .clearContent();

    /*
     * כתיבת מספר החברה בעמודה D
     * וכתיבת שמות החברים בעמודת החברה
     */

    for (
        var i = 0;
        i < validRows.length;
        i++
    ) {
        var selectedRow =
            Number(validRows[i]);

        var firstName =
            String(
                sheet
                    .getRange(selectedRow, 1)
                    .getDisplayValue() || ""
            ).trim();

        var lastName =
            String(
                sheet
                    .getRange(selectedRow, 2)
                    .getDisplayValue() || ""
            ).trim();

        var fullName =
            firstName +
            (
                lastName
                    ? " " + lastName
                    : ""
            );

        sheet
            .getRange(selectedRow, 4)
            .setValue(newCompanyNumber);

        sheet
            .getRange(i + 3, targetColumn)
            .setValue(fullName);
    }

    return {
        success: true,
        companyNumber: newCompanyNumber
    };
}

function addRowsToExistingCompany(
    companyNumber,
    selectedRows
) {
    if (
        !companyNumber ||
        !Array.isArray(selectedRows) ||
        selectedRows.length === 0
    ) {
        throw new Error(
            "יש לבחור חברה ואברך אחד לפחות."
        );
    }

    var spreadsheet =
        SpreadsheetApp.getActiveSpreadsheet();

    var sheet =
        spreadsheet.getSheetByName("חברות");

    if (!sheet) {
        throw new Error(
            'הגיליון "חברות" לא נמצא.'
        );
    }

    var lastRow =
        Math.max(sheet.getLastRow(), 1);

    var lastColumn =
        Math.max(sheet.getLastColumn(), 6);

    var companyNumberText =
        String(companyNumber).trim();

    var headers =
        sheet
            .getRange(
                1,
                1,
                1,
                lastColumn
            )
            .getDisplayValues()[0];

    var targetColumn = 0;

    for (
        var columnIndex = 5;
        columnIndex < headers.length;
        columnIndex++
    ) {
        var header =
            String(
                headers[columnIndex] || ""
            ).trim();

        if (
            header === companyNumberText
        ) {
            targetColumn =
                columnIndex + 1;

            break;
        }
    }

    if (!targetColumn) {
        throw new Error(
            "החברה שנבחרה לא נמצאה."
        );
    }

    var rowsToAdd = [];

    selectedRows.forEach(function(sheetRow) {
        var rowNumber =
            Number(sheetRow);

        if (
            !Number.isInteger(rowNumber) ||
            rowNumber < 2 ||
            rowNumber > lastRow
        ) {
            throw new Error(
                "נמצאה שורה לא תקינה."
            );
        }

        var existingCompany =
            String(
                sheet
                    .getRange(rowNumber, 4)
                    .getDisplayValue() || ""
            ).trim();

        if (existingCompany) {
            throw new Error(
                "אחד האברכים כבר משויך לחברה."
            );
        }

        if (
            rowsToAdd.indexOf(rowNumber) === -1
        ) {
            rowsToAdd.push(rowNumber);
        }
    });

    var companyLastRow =
        Math.max(sheet.getLastRow(), 3);

    // קריאה משורה 3 בלבד – שורה 2 שמורה לשגריר
    var companyValues =
        sheet
            .getRange(
                3,
                targetColumn,
                companyLastRow - 2,
                1
            )
            .getDisplayValues();

    var emptyRows = [];

    for (
        var i = 0;
        i < companyValues.length;
        i++
    ) {
        var existingName =
            String(companyValues[i][0] || "").trim();

        if (!existingName) {
            emptyRows.push(i + 3);
        }
    }

    for (
        var i = 0;
        i < companyValues.length;
        i++
    ) {
        var existingName =
            String(
                companyValues[i][0] || ""
            ).trim();

        if (!existingName) {
            emptyRows.push(i + 2);
        }
    }

    var nextRow =
        Math.max(companyLastRow + 1, 3);

    rowsToAdd.forEach(function(rowNumber) {
        var firstName =
            String(
                sheet
                    .getRange(rowNumber, 1)
                    .getDisplayValue() || ""
            ).trim();

        var lastName =
            String(
                sheet
                    .getRange(rowNumber, 2)
                    .getDisplayValue() || ""
            ).trim();

        var fullName =
            firstName +
            (
                lastName
                    ? " " + lastName
                    : ""
            );

        sheet
            .getRange(rowNumber, 4)
            .setValue(companyNumber);

        var writeRow =
            emptyRows.length > 0
                ? emptyRows.shift()
                : nextRow++;

        sheet
            .getRange(writeRow, targetColumn)
            .setValue(fullName);
    });

    return {
        success: true,
        companyNumber: companyNumber,
        addedRows: rowsToAdd
    };
}

function removeMemberFromCompany(
    sheetRow
) {
    var rowNumber =
        Number(sheetRow);

    if (
        !Number.isInteger(rowNumber) ||
        rowNumber < 2
    ) {
        throw new Error(
            "שורת האברך אינה תקינה."
        );
    }

    var spreadsheet =
        SpreadsheetApp.getActiveSpreadsheet();

    var sheet =
        spreadsheet.getSheetByName("חברות");

    if (!sheet) {
        throw new Error(
            'הגיליון "חברות" לא נמצא.'
        );
    }

    var companyNumber =
        String(
            sheet
                .getRange(rowNumber, 4)
                .getDisplayValue() || ""
        ).trim();

    if (!companyNumber) {
        throw new Error(
            "האברך אינו משויך לחברה."
        );
    }

    var firstName =
        String(
            sheet
                .getRange(rowNumber, 1)
                .getDisplayValue() || ""
        ).trim();

    var lastName =
        String(
            sheet
                .getRange(rowNumber, 2)
                .getDisplayValue() || ""
        ).trim();

    var fullName =
        firstName +
        (
            lastName
                ? " " + lastName
                : ""
        );

    var lastColumn =
        Math.max(sheet.getLastColumn(), 6);

    var headers =
        sheet
            .getRange(
                1,
                1,
                1,
                lastColumn
            )
            .getDisplayValues()[0];

    var companyColumn = 0;

    for (
        var columnIndex = 5;
        columnIndex < headers.length;
        columnIndex++
    ) {
        var header =
            String(
                headers[columnIndex] || ""
            ).trim();

        if (
            header === companyNumber
        ) {
            companyColumn =
                columnIndex + 1;

            break;
        }
    }

    if (!companyColumn) {
        throw new Error(
            "עמודת החברה לא נמצאה."
        );
    }

    var lastRow =
        Math.max(sheet.getLastRow(), 3);

    // שורה 2 נשמרת לשגריר ואינה חלק מרשימת החברים
    var ambassadorCell =
        sheet.getRange(2, companyColumn);

    // אם מסירים את השגריר מהחברה, מנקים גם את תפקידו
    if (
        String(ambassadorCell.getDisplayValue() || "").trim() === fullName
    ) {
        ambassadorCell.clearContent();
    }

    var companyRange =
        sheet.getRange(
            3,
            companyColumn,
            lastRow - 2,
            1
        );

    var companyValues =
        companyRange.getDisplayValues();

    var remainingMembers = [];
    var removed = false;

    companyValues.forEach(function(item) {
        var name =
            String(item[0] || "").trim();

        if (
            name === fullName &&
            !removed
        ) {
            removed = true;
            return;
        }

        if (name) {
            remainingMembers.push([name]);
        }
    });

    companyRange.clearContent();

    if (
        remainingMembers.length > 0
    ) {
        sheet
            .getRange(
                3,
                companyColumn,
                remainingMembers.length,
                1
            )
            .setValues(remainingMembers);
    }

    sheet
        .getRange(rowNumber, 4)
        .clearContent();

    return {
        success: true,
        row: rowNumber,
        companyNumber: companyNumber,
        name: fullName
    };
}


// הוספת נתונים לשיטס

/* =====================================================
   מציאת שורה פנויה לפי עמודות מוגדרות בלבד
   ===================================================== */

function findFirstEmptyRowByColumns(
    sheet,
    columns
) {
    var lastRow =
        Math.max(
            sheet.getLastRow(),
            1
        );

    var targetRow =
        2;

    if (lastRow < 2) {
        return targetRow;
    }

    var lastColumn =
        Math.max.apply(
            null,
            columns
        );

    var numberOfRows =
        lastRow - 1;

    var values =
        sheet
            .getRange(
                2,
                1,
                numberOfRows,
                lastColumn
            )
            .getDisplayValues();

    var formulas =
        sheet
            .getRange(
                2,
                1,
                numberOfRows,
                lastColumn
            )
            .getFormulas();

    targetRow =
        lastRow + 1;

    for (
        var i = 0;
        i < numberOfRows;
        i++
    ) {
        var isEmpty =
            true;

        columns.forEach(function(column) {
            var value =
                String(
                    values[i][column - 1] ||
                    ""
                ).trim();

            var formula =
                String(
                    formulas[i][column - 1] ||
                    ""
                ).trim();

            if (value || formula) {
                isEmpty =
                    false;
            }
        });

        if (isEmpty) {
            targetRow =
                i + 2;

            break;
        }
    }

    return targetRow;
}

/* =====================================================
   שמירת גבאי
   גיליון: הודעות לגבאים
   עמודות A:E
   ===================================================== */

function getGabaiCallerIds() {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName("הודעות לגבאים");
    if (!sheet) {
        throw new Error(
            'הגיליון "הודעות לגבאים" לא נמצא.'
        );
    }
    var lastRow = sheet.getLastRow();
    if (lastRow < 2) {
        return [];
    }
    return sheet
        .getRange(2, 5, lastRow - 1, 1)
        .getDisplayValues()
        .map(function(row) {
            return String(row[0] || "").trim();
        });
}

function saveNewGabai(data) {
    if (!data) {
        throw new Error(
            "לא התקבלו נתוני גבאי."
        );
    }

    var name =
        String(data.name || "").trim();

    var email =
        String(data.email || "").trim();

    var tzintukList =
        String(
            data.tzintukList || ""
        ).trim();

    var destinationPath =
        String(
            data.destinationPath || ""
        ).trim();

    var callerId =
        String(
            data.callerId || ""
        ).trim();

    if (!name || !email) {
        throw new Error(
            "שם גבאי ואימייל הם שדות חובה."
        );
    }

    var lock =
        LockService.getScriptLock();

    lock.waitLock(30000);

    try {
        var ss =
            SpreadsheetApp
                .getActiveSpreadsheet();

        var sheet =
            ss.getSheetByName(
                "הודעות לגבאים"
            );

        if (!sheet) {
            throw new Error(
                'הגיליון "הודעות לגבאים" לא נמצא.'
            );
        }

        var row =
            findFirstEmptyRowByColumns(
                sheet,
                [1, 2, 3, 4, 5]
            );

        sheet
            .getRange(row, 1, 1, 5)
            .setValues([
                [
                    name,
                    email,
                    tzintukList,
                    destinationPath,
                    callerId
                ]
            ]);

        return {
            success: true,
            message:
                "הגבאי נשמר בהצלחה."
        };

    } finally {
        lock.releaseLock();
    }
}

/* =====================================================
   טעינת הכפתורים מגיליון גישה
   H = מספר הכפתור
   I = פעולת הכפתור
   ===================================================== */

function getAccessButtons() {
    var ss =
        SpreadsheetApp
            .getActiveSpreadsheet();

    var sheet =
        ss.getSheetByName(
            "גישה"
        );

    if (!sheet) {
        throw new Error(
            'הגיליון "גישה" לא נמצא.'
        );
    }

    var lastRow =
        Math.max(
            sheet.getLastRow(),
            1
        );

    var values =
        sheet
            .getRange(
                1,
                8,
                lastRow,
                2
            )
            .getDisplayValues();

    var buttons =
        [];

    values.forEach(function(row, index) {
        var number =
            String(row[0] || "").trim();

        var action =
            String(row[1] || "").trim();

        if (!number || !action) {
            return;
        }

        buttons.push({
            row:
                index + 1,
            number:
                number,
            action:
                action
        });
    });

    return buttons;
}

/* =====================================================
   שמירת גישה
   גיליון: גישה
   A שם
   B אימייל
   C הרשאות
   ===================================================== */

function saveNewAccess(data) {
    if (!data) {
        throw new Error(
            "לא התקבלו נתוני גישה."
        );
    }

    var name =
        String(data.name || "").trim();

    var email =
        String(data.email || "").trim();

    var permissions =
        String(
            data.permissions || ""
        ).trim();

    if (!name || !email) {
        throw new Error(
            "שם ואימייל הם שדות חובה."
        );
    }

    var lock =
        LockService.getScriptLock();

    lock.waitLock(30000);

    try {
        var ss =
            SpreadsheetApp
                .getActiveSpreadsheet();

        var sheet =
            ss.getSheetByName(
                "גישה"
            );

        if (!sheet) {
            throw new Error(
                'הגיליון "גישה" לא נמצא.'
            );
        }

        var row =
            findFirstEmptyRowByColumns(
                sheet,
                [1, 2, 3]
            );

        sheet
            .getRange(row, 1, 1, 3)
            .setValues([
                [
                    name,
                    email,
                    permissions
                ]
            ]);

        return {
            success: true,
            message:
                "הגישה נשמרה בהצלחה."
        };

    } finally {
        lock.releaseLock();
    }
}

/* =====================================================
   שמירת רשימת צינתוקים
   גיליון: רשימת צינתוקים
   A שם הרשימה
   B מספר הרשימה
   ===================================================== */

function saveNewTzintukList(data) {
    if (!data) {
        throw new Error(
            "לא התקבלו נתוני רשימת צינתוקים."
        );
    }

    var name =
        String(data.name || "").trim();

    var number =
        String(data.number || "").trim();

    if (!name || !number) {
        throw new Error(
            "שם ומספר רשימה הם שדות חובה."
        );
    }

    var lock =
        LockService.getScriptLock();

    lock.waitLock(30000);

    try {
        var ss =
            SpreadsheetApp
                .getActiveSpreadsheet();

        var sheet =
            ss.getSheetByName(
                "רשימת צינתוקים"
            );

        if (!sheet) {
            throw new Error(
                'הגיליון "רשימת צינתוקים" לא נמצא.'
            );
        }

        var row =
            findFirstEmptyRowByColumns(
                sheet,
                [1, 2]
            );

        sheet
            .getRange(row, 1, 1, 2)
            .setValues([
                [
                    name,
                    number
                ]
            ]);

        return {
            success: true,
            message:
                "רשימת הצינתוקים נשמרה בהצלחה."
        };

    } finally {
        lock.releaseLock();
    }
}

/* =====================================================
   שמירת מספר משנה
   גיליון: רשימת צינתוקים
   C שם מספר המשנה
   D מספר המשנה
   ===================================================== */

function saveNewSecondaryNumber(data) {
    if (!data) {
        throw new Error(
            "לא התקבלו נתוני מספר משנה."
        );
    }

    var name =
        String(data.name || "").trim();

    var number =
        String(data.number || "").trim();

    if (!name || !number) {
        throw new Error(
            "שם ומספר משנה הם שדות חובה."
        );
    }

    var lock =
        LockService.getScriptLock();

    lock.waitLock(30000);

    try {
        var ss =
            SpreadsheetApp
                .getActiveSpreadsheet();

        var sheet =
            ss.getSheetByName(
                "רשימת צינתוקים"
            );

        if (!sheet) {
            throw new Error(
                'הגיליון "רשימת צינתוקים" לא נמצא.'
            );
        }

        var row =
            findFirstEmptyRowByColumns(
                sheet,
                [3, 4]
            );

        sheet
            .getRange(row, 3, 1, 2)
            .setValues([
                [
                    name,
                    number
                ]
            ]);

        return {
            success: true,
            message:
                "מספר המשנה נשמר בהצלחה."
        };

    } finally {
        lock.releaseLock();
    }
}

/* =====================================================
   מציאת שורה פנויה בגיליון העלונים
   לפי עמודות A:B בלבד
   ===================================================== */

function findFirstEmptyNewsletterRow(sheet) {
    var lastRow =
        Math.max(
            sheet.getLastRow(),
            1
        );

    if (lastRow < 2) {
        return 2;
    }

    var numberOfRows =
        lastRow - 1;

    var values =
        sheet
            .getRange(
                2,
                1,
                numberOfRows,
                2
            )
            .getDisplayValues();

    var formulas =
        sheet
            .getRange(
                2,
                1,
                numberOfRows,
                2
            )
            .getFormulas();

    for (
        var i = 0;
        i < numberOfRows;
        i++
    ) {
        var rowIsEmpty = true;

        for (
            var j = 0;
            j < 2;
            j++
        ) {
            var value =
                String(
                    values[i][j] || ""
                ).trim();

            var formula =
                String(
                    formulas[i][j] || ""
                ).trim();

            if (value || formula) {
                rowIsEmpty = false;
                break;
            }
        }

        if (rowIsEmpty) {
            return i + 2;
        }
    }

    return lastRow + 1;
}

/* =====================================================
   שמירת עלון חדש

   גיליון: עלונים
   A = שם העלון
   B = ID של קובץ ה-Drive
   ===================================================== */

function saveNewNewsletter(data) {
    assertSystemManagementAdmin_();

    if (!data) {
        throw new Error("לא התקבלו נתוני עלון.");
    }

    var name = String(data.name || "").trim();
    var fileId = String(data.fileId || "").trim();

    if (!name || !fileId) {
        throw new Error("שם העלון ו-ID הקובץ הם שדות חובה.");
    }

    var lock = LockService.getScriptLock();
    lock.waitLock(30000);

    try {
        var ss = SpreadsheetApp.openById(
            SYSTEM_MANAGEMENT_SPREADSHEET_ID
        );

        var sheet = ss.getSheetByName("עלונים");

        if (!sheet) {
            throw new Error('הגיליון "עלונים" לא נמצא.');
        }

        var targetRow = findFirstEmptyNewsletterRow(sheet);

        sheet.getRange(targetRow, 1, 1, 2).setValues([
            [name, fileId]
        ]);

        return {
            success: true,
            message: "העלון נשמר בהצלחה."
        };

    } finally {
        lock.releaseLock();
    }
}


function saveNewManagementPage(data) {
    assertSystemManagementAdmin_();

    if (!data) {
        throw new Error("לא התקבלו נתוני דף ניהול.");
    }

    var name = String(data.name || "").trim();
    var link = String(data.link || "").trim();

    if (!name || !link) {
        throw new Error("שם הדף ו-ID הקובץ הם שדות חובה.");
    }

    var lock = LockService.getScriptLock();
    lock.waitLock(30000);

    try {
        var ss = SpreadsheetApp.openById(
            SYSTEM_MANAGEMENT_SPREADSHEET_ID
        );

        var sheet = ss.getSheetByName("דפי ניהול");

        if (!sheet) {
            throw new Error('הגיליון "דפי ניהול" לא נמצא.');
        }

        var lastRow = Math.max(sheet.getLastRow(), 1);
        var targetRow = 2;

        if (lastRow >= 2) {
            var values = sheet
                .getRange(2, 1, lastRow - 1, 2)
                .getDisplayValues();

            for (var i = 0; i < values.length; i++) {
                if (
                    !String(values[i][0] || "").trim() &&
                    !String(values[i][1] || "").trim()
                ) {
                    targetRow = i + 2;
                    break;
                }

                targetRow = i + 3;
            }
        }

        sheet.getRange(targetRow, 1, 1, 2).setValues([
            [name, link]
        ]);

        return {
            success: true,
            message: "דף הניהול נשמר בהצלחה."
        };

    } finally {
        lock.releaseLock();
    }
}

/* =====================================================
   מציאת עמודה פנויה בגיליון המעמדים

   כל עמודה מייצגת מעמד אחד.
   הבדיקה מתבצעת לפי כל השורות הקיימות
   בגיליון, ולא לפי גיליון אחר.
   ===================================================== */

function findFirstEmptyEventColumn(sheet) {
    var lastColumn =
        Math.max(
            sheet.getLastColumn(),
            1
        );

    var lastRow =
        Math.max(
            sheet.getLastRow(),
            3
        );

    var values =
        sheet
            .getRange(
                1,
                1,
                lastRow,
                lastColumn
            )
            .getDisplayValues();

    var formulas =
        sheet
            .getRange(
                1,
                1,
                lastRow,
                lastColumn
            )
            .getFormulas();

    for (
        var columnIndex = 0;
        columnIndex < lastColumn;
        columnIndex++
    ) {
        var columnIsEmpty = true;

        for (
            var rowIndex = 0;
            rowIndex < lastRow;
            rowIndex++
        ) {
            var value =
                String(
                    values[rowIndex][columnIndex] || ""
                ).trim();

            var formula =
                String(
                    formulas[rowIndex][columnIndex] || ""
                ).trim();

            if (value || formula) {
                columnIsEmpty = false;
                break;
            }
        }

        if (columnIsEmpty) {
            return columnIndex + 1;
        }
    }

    return lastColumn + 1;
}

/* =====================================================
   שמירת מעמד חדש

   גיליון: מעמדים
   כל מעמד נשמר בעמודה נפרדת:

   שורה 1 = שם המעמד
   שורה 2 = ID של קובץ כלל התמונות
   שורה 3 ומטה = ID של כל תמונה בנפרד
   ===================================================== */


function saveNewEvent(data) {
    assertSystemManagementAdmin_();

    if (!data) {
        throw new Error("לא התקבלו נתוני מעמד.");
    }

    var name = String(data.name || "").trim();
    var allImagesFileId = String(data.allImagesFileId || "").trim();
    var imageIds = Array.isArray(data.imageIds) ? data.imageIds : [];
    var addToExisting = data.addToExisting === true;

    imageIds = imageIds
        .map(function(value) {
            return String(value || "").trim();
        })
        .filter(function(value) {
            return value !== "";
        });

    if (!name) {
        throw new Error("שם המעמד הוא שדה חובה.");
    }

    var lock = LockService.getScriptLock();
    lock.waitLock(30000);

    try {
        var ss = SpreadsheetApp.openById(
            SYSTEM_MANAGEMENT_SPREADSHEET_ID
        );

        var sheet = ss.getSheetByName("מעמדים");

        if (!sheet) {
            throw new Error('הגיליון "מעמדים" לא נמצא.');
        }

        var lastColumn = Math.max(sheet.getLastColumn(), 1);
        var headers = sheet.getRange(1, 1, 1, lastColumn)
            .getDisplayValues()[0];

        var targetColumn = 0;

        for (var c = 0; c < headers.length; c++) {
            if (String(headers[c] || "").trim() === name) {
                targetColumn = c + 1;
                break;
            }
        }

        if (addToExisting) {
            if (!targetColumn) {
                throw new Error("לא נמצא מעמד קיים בשם: " + name);
            }
        } else {
            if (targetColumn) {
                throw new Error(
                    "כבר קיים מעמד בשם הזה. אם ברצונך להוסיף לו תמונות, סמן הוספה למעמד קיים."
                );
            }

            targetColumn = findFirstEmptyEventColumn(sheet);
            sheet.getRange(1, targetColumn).setValue(name);
        }

        if (allImagesFileId) {
            sheet.getRange(2, targetColumn).setValue(allImagesFileId);
        }

        if (imageIds.length) {
            var startRow = Math.max(
                sheet.getLastRow() + 1,
                3
            );

            sheet.getRange(
                startRow,
                targetColumn,
                imageIds.length,
                1
            ).setValues(imageIds.map(function(id) {
                return [id];
            }));
        }

        return {
            success: true,
            message: "המעמד נשמר בהצלחה."
        };

    } finally {
        lock.releaseLock();
    }
}


/*
 * שמירת כל קובץ מיד לאחר שהעלאתו הסתיימה.
 * כך גם אם עוצרים באמצע, המזהים שכבר התקבלו נשמרים.
 */
function saveEventUploadedFile(data) {
    assertSystemManagementAdmin_();

    if (!data) {
        throw new Error("לא התקבלו נתוני קובץ.");
    }

    var name = String(data.name || "").trim();
    var year = String(data.year || "").trim();
    var filePath = String(data.filePath || "").trim();
    var fileId = String(data.fileId || "").trim();
    var addToExisting = data.addToExisting === true;

    if (!name || !year || !filePath || !fileId) {
        throw new Error("חסרים פרטים לשמירת הקובץ.");
    }

    var lock = LockService.getScriptLock();
    lock.waitLock(30000);

    try {
        var ss = SpreadsheetApp.openById(
            SYSTEM_MANAGEMENT_SPREADSHEET_ID
        );

        var sheet = ss.getSheetByName("מעמדים");

        if (!sheet) {
            throw new Error('הגיליון "מעמדים" לא נמצא.');
        }

        var lastColumn = Math.max(sheet.getLastColumn(), 1);
        var headers = sheet.getRange(1, 1, 1, lastColumn)
            .getDisplayValues()[0];

        var targetColumn = 0;

        for (var c = 0; c < headers.length; c++) {
            if (String(headers[c] || "").trim() === name) {
                targetColumn = c + 1;
                break;
            }
        }

        if (addToExisting && !targetColumn) {
            throw new Error("המעמד הקיים לא נמצא בשיטס.");
        }

        if (!addToExisting && targetColumn) {
            throw new Error(
                "כבר קיים מעמד בשם הזה. יש לבחור הוספה למעמד קיים."
            );
        }

        if (!targetColumn) {
            targetColumn = findFirstEmptyEventColumn(sheet);
            sheet.getRange(1, targetColumn).setValue(name);
        }

        // גיליון מעקב נפרד, כדי לא להכניס שמות קבצים
        // לעמודת מזהי התמונות של המעמד.
        var tracking = ss.getSheetByName("מעקב העלאת מעמדים");

        if (!tracking) {
            tracking = ss.insertSheet("מעקב העלאת מעמדים");
            tracking.getRange(1, 1, 1, 5).setValues([[
                "שם מעמד",
                "שנה",
                "נתיב קובץ",
                "ID קובץ",
                "הקובץ הבא"
            ]]);
        }

        var trackingLastRow = tracking.getLastRow();
        var trackingValues = trackingLastRow >= 2
            ? tracking.getRange(2, 1, trackingLastRow - 1, 5)
                .getDisplayValues()
            : [];

        // מניעת רישום כפול של אותו נתיב.
        for (var i = 0; i < trackingValues.length; i++) {
            if (
                String(trackingValues[i][0]).trim() === name &&
                String(trackingValues[i][1]).trim() === year &&
                String(trackingValues[i][2]).trim() === filePath
            ) {
                return {
                    success: true,
                    duplicate: true
                };
            }
        }

        // הוספת ה-ID לעמודת המעמד.
        var targetRow = Math.max(sheet.getLastRow() + 1, 3);

        sheet.getRange(targetRow, targetColumn).setValue(fileId);

        // רישום הנתיב וה-ID בגיליון המעקב.
        tracking.appendRow([
            name,
            year,
            filePath,
            fileId,
            ""
        ]);

        return {
            success: true
        };

    } finally {
        lock.releaseLock();
    }
}


/*
 * מחזיר את שמות הקבצים שכבר הועלו,
 * כדי לדלג עליהם כאשר בוחרים שוב את אותה תיקייה.
 */
function getEventUploadedPaths(name, year) {
    assertSystemManagementAdmin_();

    name = String(name || "").trim();
    year = String(year || "").trim();

    var ss = SpreadsheetApp.openById(
        SYSTEM_MANAGEMENT_SPREADSHEET_ID
    );

    var tracking = ss.getSheetByName("מעקב העלאת מעמדים");

    if (!tracking || tracking.getLastRow() < 2) {
        return [];
    }

    var values = tracking.getRange(
        2, 1, tracking.getLastRow() - 1, 5
    ).getDisplayValues();

    return values
        .filter(function(row) {
            return (
                String(row[0]).trim() === name &&
                String(row[1]).trim() === year &&
                String(row[2]).trim() !== "" &&
                String(row[2]).trim() !== "__PENDING__"
            );
        })
        .map(function(row) {
            return String(row[2]).trim();
        });
}


/*
 * שמירת שם הקובץ הראשון שעדיין לא הועלה.
 */
function saveEventPendingFile(name, year, fileName) {
    assertSystemManagementAdmin_();

    name = String(name || "").trim();
    year = String(year || "").trim();
    fileName = String(fileName || "").trim();

    var ss = SpreadsheetApp.openById(
        SYSTEM_MANAGEMENT_SPREADSHEET_ID
    );

    var tracking = ss.getSheetByName("מעקב העלאת מעמדים");

    if (!tracking) {
        tracking = ss.insertSheet("מעקב העלאת מעמדים");
        tracking.getRange(1, 1, 1, 5).setValues([[
            "שם מעמד",
            "שנה",
            "נתיב קובץ",
            "ID קובץ",
            "הקובץ הבא"
        ]]);
    }

    var lastRow = tracking.getLastRow();

    if (lastRow >= 2) {
        var values = tracking.getRange(2, 1, lastRow - 1, 5)
            .getDisplayValues();

        for (var i = 0; i < values.length; i++) {
            if (
                String(values[i][0]).trim() === name &&
                String(values[i][1]).trim() === year &&
                String(values[i][2]).trim() === "__PENDING__"
            ) {
                tracking.getRange(i + 2, 5).setValue(fileName);
                return { success: true };
            }
        }
    }

    tracking.appendRow([
        name,
        year,
        "__PENDING__",
        "",
        fileName
    ]);

    return { success: true };
}


/*
 * יצירת ZIP מכל התמונות שכבר שמורות בעמודת המעמד.
 * כך גם לאחר עצירה והמשך, ה-ZIP כולל את כל הקבצים.
 */
function createEventZip(fileIds, eventName, year, pathsById) {
    assertSystemManagementAdmin_();
    try {
        if (!Array.isArray(fileIds) || !fileIds.length) {
            return { success: false, id: "" };
        }

        var result = gatewayCall_({
            action: 'zip',
            path: getSystemUploadPathArray_('event', year, eventName),
            fileIds: fileIds,
            names: pathsById || {},
            zipName: eventName + ".zip"
        });

        return { success: true, id: result.id };
    } catch (error) {
        console.error("יצירת ZIP נכשלה: " + String(error));
        return { success: false, id: "" };
    }
}


//הוראות קבע ניהול

function getStandingOrdersManagementData() {
    var ss =
        SpreadsheetApp.getActiveSpreadsheet();

    var sheet =
        ss.getSheetByName("הוראות קבע");

    if (!sheet) {
        throw new Error(
            'הגיליון "הוראות קבע" לא נמצא.'
        );
    }

    var lastRow =
        sheet.getLastRow();

    var lastColumn =
        sheet.getLastColumn();

    if (lastRow < 3 || lastColumn < 9) {
        return {
            success: true,
            months: [],
            rows: []
        };
    }

    var values =
        sheet
            .getRange(
                1,
                1,
                lastRow,
                lastColumn
            )
            .getDisplayValues();

    var yearRow = values[0];
    var monthRow = values[1];

    var months = [];
    var currentYear = "";

    /*
     * שורה 1 יכולה להיות ממוזגת.
     * בתאים הממוזגים הערך מופיע בדרך כלל
     * רק בתא הראשון, ולכן אנו ממשיכים
     * להשתמש בשנה האחרונה שנמצאה.
     */
    for (
        var columnIndex = 8;
        columnIndex < lastColumn;
        columnIndex++
    ) {
        var year =
            String(
                yearRow[columnIndex] || ""
            ).trim();

        var month =
            String(
                monthRow[columnIndex] || ""
            ).trim();

        if (year) {
            currentYear = year;
        }

        /*
         * מציגים רק חודש שיש לו גם שם חודש
         * וגם שנה משורה 1.
         */
        if (!month || !currentYear) {
            continue;
        }

        months.push({
            column: columnIndex + 1,
            month: month,
            year: currentYear,
            name: month + " " + currentYear
        });
    }

    var rows = [];

    /*
     * נתוני האברכים מתחילים בשורה 3.
     */
    for (
        var rowIndex = 2;
        rowIndex < values.length;
        rowIndex++
    ) {
        var row =
            values[rowIndex];

        var hasData =
            row
                .slice(0, 8)
                .some(function(value) {
                    return String(
                        value || ""
                    ).trim() !== "";
                });

        if (!hasData) {
            continue;
        }

        var monthsForRow =
            months.map(function(month) {
                return {
                    column: month.column,
                    name: month.name,
                    month: month.month,
                    year: month.year,
                    status:
                        row[
                            month.column - 1
                        ] || ""
                };
            });

        rows.push({
            rowNumber: rowIndex + 1,

            notes: row[0] || "",
            firstName: row[1] || "",
            lastName: row[2] || "",
            phone: row[3] || "",
            hasStandingOrder: row[4] || "",
            paymentType: row[5] || "",
            collectionDay: row[6] || "",
            paymentAmount: row[7] || "",

            months: monthsForRow
        });
    }

    return {
        success: true,
        months: months,
        rows: rows
    };
}

function saveStandingOrderChanges(data) {
    if (!data) {
        throw new Error(
            "לא התקבלו נתונים לשמירה."
        );
    }

    var rowNumber = Number(data.rowNumber);

    if (!rowNumber || rowNumber < 3) {
        throw new Error(
            "מספר שורת האברך אינו תקין."
        );
    }

    var ss =
        SpreadsheetApp.getActiveSpreadsheet();

    var sheet =
        ss.getSheetByName("הוראות קבע");

    if (!sheet) {
        throw new Error(
            'הגיליון "הוראות קבע" לא נמצא.'
        );
    }

    // שמירת פרטי האברך כרגיל
    var basicValues = [
        data.notes || "",
        data.firstName || "",
        data.lastName || "",
        data.phone || "",
        data.hasStandingOrder || "",
        data.paymentType || "",
        data.collectionDay || "",
        data.paymentAmount || ""
    ];

    sheet
        .getRange(rowNumber, 1, 1, 8)
        .setValues([basicValues]);

    // שמירת חודשים שנשלחו בלבד.
    // חודש שלא נשלח לא נכתב ולא משתנה בגיליון.
    if (Array.isArray(data.months)) {
        data.months.forEach(function(month) {
            var column = Number(month.column);

            if (
                !column ||
                column < 9 ||
                column > sheet.getLastColumn()
            ) {
                return;
            }

            sheet
                .getRange(rowNumber, column)
                .setValue(
                    month.status == null
                        ? ""
                        : String(month.status)
                );
        });
    }

    return {
        success: true
    };
}

//פרסומת ועדכונים

function getAdvertisementSettings() {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName("פרסומת");

    if (!sheet) {
        throw new Error('הגיליון "פרסומת" לא נמצא.');
    }

    /*
     * מבנה חדש בגיליון "פרסומת" - שורה 2:
     * A = פתיחת פרסומת (כן/לא)
     * B = משך הצגה בשניות
     * C = לחצן מעבר למפרסם (כן/לא)
     * D = טקסט לחצן המפרסם
     * E = קישור למפרסם
     * F = כותרת/סמלים למעלה (כן/לא)
     * G = סוג סמלים (BASE64/לינק/ללא)
     * H = סמל 1
     * I = סמל 2
     * J = סוג פרסום (טקסט/סקר/לינק/BASE64)
     * K = כותרת
     * L = גוף טקסט/סקר
     * M = קישור לתוכן מסוג לינק
     * N = קוד BASE64 לתוכן
     */
    var values = sheet.getRange(2, 1, 1, 14).getDisplayValues()[0];

    var enabled = String(values[0] || "").trim();
    var duration = String(values[1] || "").trim();
    var advertiserButtonEnabled = String(values[2] || "").trim();
    var advertiserButtonText = String(values[3] || "").trim();
    var advertiserButtonLink = String(values[4] || "").trim();
    var showHeader = String(values[5] || "").trim();
    var iconType = String(values[6] || "").trim();
    var iconOne = String(values[7] || "").trim();
    var iconTwo = String(values[8] || "").trim();
    var advertisementType = String(values[9] || "").trim();
    var title = String(values[10] || "").trim();
    var text = String(values[11] || "").trim();
    var contentLink = String(values[12] || "").trim();
    var base64 = String(values[13] || "").trim();

    var advertisement = "";
    if (advertisementType === "BASE64") {
        advertisement = base64;
    } else if (advertisementType === "לינק") {
        advertisement = contentLink;
    } else {
        advertisement = text;
    }

    return {
        advertisement: advertisement,
        iconOne: iconOne,
        iconTwo: iconTwo,
        enabled: enabled,
        duration: duration,
        advertisementType: advertisementType,
        iconType: iconType,
        title: title,
        text: text,
        link: contentLink,
        linkText: advertiserButtonText,
        advertiserButtonEnabled: advertiserButtonEnabled,
        advertiserButtonText: advertiserButtonText,
        advertiserButtonLink: advertiserButtonLink,
        showHeader: showHeader,
        base64: base64
    };
}

// שמירת הגדרות הפרסומת

function saveAdvertisementSettings(data) {
    if (!data) {
        throw new Error("לא התקבלו נתוני פרסומת.");
    }

    var enabled = String(data.enabled || "").trim();
    var duration = String(data.duration || "").trim();
    var advertiserButtonEnabled = String(data.advertiserButtonEnabled || "").trim();
    var advertiserButtonText = String(data.advertiserButtonText || "").trim();
    var advertiserButtonLink = String(data.advertiserButtonLink || "").trim();
    var showHeader = String(data.showHeader || "").trim();
    var iconType = String(data.iconType || "").trim();
    var iconOne = String(data.iconOne || "").trim();
    var iconTwo = String(data.iconTwo || "").trim();
    var advertisementType = String(data.advertisementType || "").trim();
    var title = String(data.title || "").trim();
    var text = String(data.text || "").trim();
    var contentLink = String(data.contentLink || "").trim();
    var base64 = String(data.base64 || "").trim();

    var allowedAdvertisementTypes = ["טקסט", "סקר", "לינק", "BASE64"];
    var allowedIconTypes = ["BASE64", "לינק", "ללא"];

    if (allowedAdvertisementTypes.indexOf(advertisementType) === -1) {
        throw new Error("סוג הפרסום אינו תקין.");
    }

    if (allowedIconTypes.indexOf(iconType) === -1) {
        throw new Error("סוג האייקונים אינו תקין.");
    }

    if (enabled !== "כן" && enabled !== "לא") {
        throw new Error("ערך ההפעלה חייב להיות כן או לא.");
    }

    if (!duration || isNaN(Number(duration)) || Number(duration) < 0) {
        throw new Error("יש להזין זמן תקין בשניות.");
    }

    if (advertiserButtonEnabled !== "כן" && advertiserButtonEnabled !== "לא") {
        throw new Error("יש לבחור האם להציג לחצן מעבר למפרסם.");
    }

    if (advertiserButtonEnabled === "כן") {
        if (!advertiserButtonText) {
            throw new Error("יש להזין טקסט ללחצן המפרסם.");
        }
        if (!advertiserButtonLink || !/^https?:\/\/\S+$/i.test(advertiserButtonLink)) {
            throw new Error("יש להזין קישור תקין למפרסם.");
        }
    }

    if (showHeader !== "כן" && showHeader !== "לא") {
        throw new Error("יש לבחור האם להציג כותרת וסמלים למעלה.");
    }

    if (showHeader === "כן") {
        if (!title) {
            throw new Error("יש להזין כותרת להצגה למעלה.");
        }
        if (iconType !== "ללא" && (!iconOne || !iconTwo)) {
            throw new Error("יש להזין את שני הסמלים.");
        }
    }

    if (advertisementType === "טקסט" && !title && !text) {
        throw new Error("יש להזין כותרת או גוף טקסט.");
    }

    if (advertisementType === "סקר" && !title && !text) {
        throw new Error("יש להזין כותרת או גוף הסקר.");
    }

    if (advertisementType === "לינק" && !/^https?:\/\/\S+$/i.test(contentLink)) {
        throw new Error("קישור הפרסום חייב להתחיל ב־http:// או https://.");
    }

    if (advertisementType === "BASE64" && !base64) {
        throw new Error("יש להזין קוד BASE64.");
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName("פרסומת");

    if (!sheet) {
        throw new Error('הגיליון "פרסומת" לא נמצא.');
    }

    sheet.getRange(2, 1, 1, 14).setValues([[
        enabled,
        duration,
        advertiserButtonEnabled,
        advertiserButtonText,
        advertiserButtonLink,
        showHeader,
        iconType,
        iconOne,
        iconTwo,
        advertisementType,
        title,
        text,
        contentLink,
        base64
    ]]);

    return {
        success: true,
        message: "הגדרות הפרסומת נשמרו בהצלחה."
    };
}

//הרשמה בפרסום

function saveAdvertisementRegistration(data) {
    if (!data) {
        throw new Error(
            "לא התקבלו נתוני הרשמה."
        );
    }

    var name =
        String(
            data.name || ""
        ).trim();

    var email =
        String(
            data.email || ""
        ).trim();

    var status =
        String(
            data.status || ""
        ).trim();

    if (!name) {
        throw new Error(
            "לא נמצא שם משתמש."
        );
    }

    if (
        status !== "אישר" &&
        status !== "ביטל"
    ) {
        throw new Error(
            "סטטוס הרשמה אינו תקין."
        );
    }

    var ss =
        SpreadsheetApp
            .getActiveSpreadsheet();

    var sheet =
        ss.getSheetByName(
            "הרשמה"
        );

    if (!sheet) {
        throw new Error(
            'הגיליון "הרשמה" לא נמצא.'
        );
    }

    var lock =
        LockService
            .getScriptLock();

    lock.waitLock(30000);

    try {
        sheet.appendRow([
            name,
            email,
            status
        ]);

        return {
            success: true,
            message:
                "הבחירה נשמרה בהצלחה."
        };
    } finally {
        lock.releaseLock();
    }
}

function saveAdvertisementResponse(userName, userEmail, status) {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName("הרשמה");

    if (!sheet) {
        sheet = ss.insertSheet("הרשמה");
        sheet.getRange("A1:C1").setValues([
            ["שם", "מייל", "סטטוס"]
        ]);
    }

    sheet.appendRow([
        userName || "",
        userEmail || "",
        status || ""
    ]);

    return {
        status: "success"
    };
}


//רשימות גישה לניהול המערכת
function getTemplateSheetData() {
    var sheetName =
        "רשימת התפוצה";

    var spreadsheet =
        SpreadsheetApp
            .getActiveSpreadsheet();

    var sheet =
        spreadsheet.getSheetByName(
            sheetName
        );

    if (!sheet) {
        throw new Error(
            "לא נמצא גיליון בשם: " +
            sheetName
        );
    }

    var lastRow =
        sheet.getLastRow();

    var lists = [];

    if (lastRow < 2) {
        return {
            lists: lists
        };
    }

    /*
     * עמודה A — שם להצגה
     * עמודה B — מזהה רשימת תפוצה עבור SMS
     * עמודה C — מספר/ערך רשימת תפוצה עבור צינתוק
     *
     * templateId נשמר כ־B כדי לא לפגוע
     * בשימוש הקיים בניהול הגישה.
     */

    var rows =
        sheet
            .getRange(
                2,
                1,
                lastRow - 1,
                3
            )
            .getDisplayValues();

    rows.forEach(function(row) {
        var name =
            String(
                row[0] || ""
            ).trim();

        var smsList =
            String(
                row[1] || ""
            ).trim();

        var tzintukList =
            String(
                row[2] || ""
            ).trim();

        /*
         * רשומה שאין בה ערך לאף אחת
         * מהעמודות B/C אינה רלוונטית
         * לתפריטים.
         */
        if (!smsList && !tzintukList) {
            return;
        }

        lists.push({
            name:
                name ||
                smsList ||
                tzintukList,
            templateId:
                smsList,
            smsList:
                smsList,
            tzintukList:
                tzintukList
        });
    });

    return {
        lists: lists
    };
}

//פרסומת

function handleGetAdvertisementSettings_(callback) {
  try {
    return jsonp_(
      getAdvertisementSettings(),
      callback
    );
  } catch (error) {
    return jsonp_(
      {
        status: "error",
        message: String(error)
      },
      callback
    );
  }
}

//דוחות

function getSystemReportsConfig() {
    var spreadsheet =
        SpreadsheetApp.getActiveSpreadsheet();

    var sheet =
        spreadsheet.getSheetByName("דוחו\"ת");

    if (!sheet) {
        throw new Error(
            "לא נמצא גיליון בשם דוחו\"ת"
        );
    }

    var lastRow =
        sheet.getLastRow();

    if (lastRow < 1) {
        return [];
    }

    var values =
        sheet
            .getRange(1, 1, lastRow, 3)
            .getDisplayValues();

    var reports = [];

    values.forEach(function (row, index) {
        var reportName =
            String(row[0] || "").trim();

        var fileName =
            String(row[1] || "").trim();

        var folderPath =
            String(row[2] || "").trim();

        if (
            !reportName ||
            !fileName ||
            !folderPath
        ) {
            return;
        }

        var lowerFileName =
            fileName.toLowerCase();

        var isHeader =
            index === 0 &&
            (
                reportName.indexOf("שם") !== -1 ||
                reportName.indexOf("דוח") !== -1 ||
                lowerFileName.indexOf("קובץ") !== -1 ||
                folderPath.indexOf("נתיב") !== -1
            );

        if (isHeader) {
            return;
        }

        if (
            lowerFileName.slice(-5) !== ".ymgr"
        ) {
            fileName += ".ymgr";
        }

        reports.push({
            reportName: reportName,
            fileName: fileName,
            folderPath: folderPath
        });
    });

    return reports;
}

//סימון תשלום

function סימון_חודש_נוכחי_בהוראות_קבע() {
  const שם_גיליון = 'הוראות קבע';
  const שורת_שנה = 1;
  const שורת_חודש = 2;
  const שורה_ראשונה_של_נתונים = 3;

  const עמודת_סוג_תשלום = 5; // E
  const עמודת_אמצעי_תשלום = 6; // F
  const עמודה_ראשונה_של_חודשים = 9; // I

  const גיליון = SpreadsheetApp
    .getActiveSpreadsheet()
    .getSheetByName(שם_גיליון);

  if (!גיליון) {
    throw new Error('לא נמצא גיליון בשם: ' + שם_גיליון);
  }

  const אזור_החודשים = גיליון.getLastColumn() - עמודה_ראשונה_של_חודשים + 1;

  if (אזור_החודשים <= 0) {
    throw new Error('לא נמצאו עמודות חודשים מעמודה I ומעלה.');
  }

  const שורה_1 = גיליון
    .getRange(שורת_שנה, עמודה_ראשונה_של_חודשים, 1, אזור_החודשים)
    .getDisplayValues()[0];

  const שורה_2 = גיליון
    .getRange(שורת_חודש, עמודה_ראשונה_של_חודשים, 1, אזור_החודשים)
    .getDisplayValues()[0];

  // זיהוי השנה והחודש העברי הנוכחיים
  const תאריך_נוכחי = new Date();
  const אזור_זמן = Session.getScriptTimeZone();

  const חלקי_תאריך = new Intl.DateTimeFormat(
    'he-IL-u-ca-hebrew',
    {
      year: 'numeric',
      month: 'long',
      timeZone: אזור_זמן
    }
  ).formatToParts(תאריך_נוכחי);

  const ערך_שנה = חלקי_תאריך.find(
    חלק => חלק.type === 'year'
  )?.value || '';

  const מספר_שנה = parseInt(
    ערך_שנה.replace(/[^\d]/g, ''),
    10
  );

  // המרה מ־5787 ל־תשפז
  const שנה_נוכחית = המרת_שנה_עברית_לאותיות(מספר_שנה);

  const חודש_נוכחי = נרמול_חודש_עברי(
    חלקי_תאריך.find(חלק => חלק.type === 'month')?.value || ''
  );

  /*
   * בשורה 1 ייתכן שהשנה מופיעה רק בתחילת קבוצת חודשים,
   * לכן מעבירים את השנה האחרונה שנמצאה גם לתאים הריקים שאחריה.
   */
  const שנים_לכל_עמודה = [];
  let שנה_פעילה = '';

  for (let i = 0; i < שורה_1.length; i++) {
    const שנה_בתא = נרמול_שנה_עברית(שורה_1[i]);

    if (שנה_בתא) {
      שנה_פעילה = שנה_בתא;
    }

    שנים_לכל_עמודה[i] = שנה_פעילה;
  }

  const אינדקס_תחילת_השנה = שנים_לכל_עמודה.findIndex(
    שנה => שנה === שנה_נוכחית
  );

  if (אינדקס_תחילת_השנה === -1) {
    throw new Error(
      'לא נמצאה השנה העברית הנוכחית בשורה 1: ' + שנה_נוכחית
    );
  }

  /*
   * סוף השנה הוא העמודה הראשונה שבה מתחילה שנה אחרת.
   * החיפוש נעשה רק בתוך השנה הנוכחית.
   */
  let אינדקס_סיום_השנה = שורה_1.length;

  for (
    let i = אינדקס_תחילת_השנה + 1;
    i < שנים_לכל_עמודה.length;
    i++
  ) {
    if (
      שנים_לכל_עמודה[i] &&
      שנים_לכל_עמודה[i] !== שנה_נוכחית
    ) {
      אינדקס_סיום_השנה = i;
      break;
    }
  }

  // חיפוש החודש הנוכחי רק בתוך תחום השנה הנוכחית
  let אינדקס_חודש = -1;

  for (
    let i = אינדקס_תחילת_השנה;
    i < אינדקס_סיום_השנה;
    i++
  ) {
    if (נרמול_חודש_עברי(שורה_2[i]) === חודש_נוכחי) {
      אינדקס_חודש = i;
      break;
    }
  }

  if (אינדקס_חודש === -1) {
    throw new Error(
      'לא נמצא החודש העברי הנוכחי בשורה 2: ' + חודש_נוכחי
    );
  }

  const עמודת_החודש_הנוכחי =
    עמודה_ראשונה_של_חודשים + אינדקס_חודש;

  const מספר_השורות =
    גיליון.getLastRow() - שורה_ראשונה_של_נתונים + 1;

  if (מספר_השורות <= 0) {
    return;
  }

  const סוגי_תשלום = גיליון
    .getRange(
      שורה_ראשונה_של_נתונים,
      עמודת_סוג_תשלום,
      מספר_השורות,
      1
    )
    .getDisplayValues();

  const אמצעי_תשלום = גיליון
    .getRange(
      שורה_ראשונה_של_נתונים,
      עמודת_אמצעי_תשלום,
      מספר_השורות,
      1
    )
    .getDisplayValues();

  const ערכי_חודש_נוכחי = גיליון
    .getRange(
      שורה_ראשונה_של_נתונים,
      עמודת_החודש_הנוכחי,
      מספר_השורות,
      1
    )
    .getValues();

  const כתובות_לעדכון = [];

  for (let i = 0; i < מספר_השורות; i++) {
    const סוג = String(סוגי_תשלום[i][0]).trim();
    const אמצעי = String(אמצעי_תשלום[i][0]).trim();

    const שורה_מתאימה =
      סוג === 'V' &&
      (אמצעי === 'אשראי' || אמצעי === 'בנקאי');

    // בדיקה שהתא באמת ריק, בלי לגעת ב-V קיים
    const תא_ריק = ערכי_חודש_נוכחי[i][0] === '';

    if (שורה_מתאימה && תא_ריק) {
      const מספר_שורה = שורה_ראשונה_של_נתונים + i;
      const כתובת = גיליון
        .getRange(מספר_שורה, עמודת_החודש_הנוכחי)
        .getA1Notation();

      כתובות_לעדכון.push(כתובת);
    }
  }

  if (כתובות_לעדכון.length > 0) {
    גיליון
      .getRangeList(כתובות_לעדכון)
      .setValue('V');
  }

  Logger.log(
    'סומנו ' +
    כתובות_לעדכון.length +
    ' שורות עבור ' +
    חודש_נוכחי +
    ' ' +
    שנה_נוכחית
  );
}


/**
 * מנקה גרשיים, גרשיים עבריים, רווחים וניקוד
 * כדי לאפשר התאמה בין צורות כתיבה שונות של השנה.
 */
function נרמול_שנה_עברית(ערך) {
  return String(ערך || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[״"'׳׳\s]/g, '')
    .trim();
}


/**
 * מאחד צורות כתיבה שונות של חודשי השנה העברית.
 */
function נרמול_חודש_עברי(ערך) {
  let חודש = String(ערך || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[״"'׳׳\s]/g, '')
    .trim();

  const התאמות = {
    'סיון': 'סיוון',
    'מרחשון': 'חשוון',
    'מרחשוון': 'חשוון',
    'אדרI': 'אדר א',
    'אדרII': 'אדר ב',
    'אדר1': 'אדר א',
    'אדר2': 'אדר ב'
  };

  return התאמות[חודש] || חודש;
}

function המרת_שנה_עברית_לאותיות(שנה) {
  let מספר = שנה % 1000;
  let תוצאה = '';

  // מאות בגימטריה:
  // 500 = תק, 600 = תר, 700 = תש,
  // 800 = תת, 900 = תתק
  const מאות = [
    [900, 'תתק'],
    [800, 'תת'],
    [700, 'תש'],
    [600, 'תר'],
    [500, 'תק'],
    [400, 'ת'],
    [300, 'ש'],
    [200, 'ר'],
    [100, 'ק']
  ];

  for (const [ערך, אותיות] of מאות) {
    if (מספר >= ערך) {
      תוצאה += אותיות;
      מספר -= ערך;
      break;
    }
  }

  // 15 ו־16 נכתבים ט״ו וט״ז, ללא גרשיים כאן
  if (מספר === 15) {
    תוצאה += 'טו';
    return תוצאה;
  }

  if (מספר === 16) {
    תוצאה += 'טז';
    return תוצאה;
  }

  const עשרות = [
    [90, 'צ'],
    [80, 'פ'],
    [70, 'ע'],
    [60, 'ס'],
    [50, 'נ'],
    [40, 'מ'],
    [30, 'ל'],
    [20, 'כ']
  ];

  for (const [ערך, אות] of עשרות) {
    if (מספר >= ערך) {
      תוצאה += אות;
      מספר -= ערך;
      break;
    }
  }

  const יחידות = {
    9: 'ט',
    8: 'ח',
    7: 'ז',
    6: 'ו',
    5: 'ה',
    4: 'ד',
    3: 'ג',
    2: 'ב',
    1: 'א'
  };

  if (יחידות[מספר]) {
    תוצאה += יחידות[מספר];
  }

  return תוצאה;
}

/* =====================================================
   העלאת קבצים ל-Drive של המשתמש המחובר
   הרשאה: מנהלים בלבד (הרשאה מספר 15)
   ===================================================== */

var SYSTEM_MANAGEMENT_SPREADSHEET_ID =
    "1RnipWrfvxJWoSuwt5NCojRh-slKZp1AFwmRuQl5vYCw";


function assertSystemManagementAdmin_() {
    var email = String(
        Session.getActiveUser().getEmail() || ""
    ).trim().toLowerCase();

    if (!email) {
        throw new Error(
            "לא ניתן לזהות את חשבון Google המחובר. יש להתחבר לחשבון Google."
        );
    }

    var ss = SpreadsheetApp.openById(
        SYSTEM_MANAGEMENT_SPREADSHEET_ID
    );

    var sheet = ss.getSheetByName("גישה");

    if (!sheet) {
        throw new Error('הגיליון "גישה" לא נמצא.');
    }

    var lastRow = sheet.getLastRow();

    if (lastRow < 2) {
        throw new Error("אין משתמשים מורשים במערכת.");
    }

    var values = sheet
        .getRange(2, 1, lastRow - 1, 4)
        .getDisplayValues();

    var isAdmin = false;

    for (var i = 0; i < values.length; i++) {
        var rowEmail = String(values[i][1] || "")
            .trim()
            .toLowerCase();

        if (rowEmail !== email) {
            continue;
        }

        var permissions = String(values[i][2] || "")
            .split(",")
            .map(function(value) {
                return Number(String(value).trim());
            });

        // ניהול מערכת הקבוצה הוא כפתור מספר 16
        isAdmin = permissions.indexOf(16) !== -1;
        break;
    }

    if (!isAdmin) {
        throw new Error(
            "אין לך הרשאת מנהל לביצוע פעולה זו."
        );
    }

    return email;
}


/**
 * data:
 * {
 *   type: newsletter | management | event,
 *   name: שם הקובץ,
 *   year: שנה עברית,
 *   mimeType: סוג הקובץ,
 *   base64: תוכן הקובץ בקידוד Base64
 * }
 */
function uploadSystemDriveFile(data) {
    assertSystemManagementAdmin_();

    if (!data || !data.base64 || !data.name) {
        throw new Error("חסרים נתונים להעלאת הקובץ.");
    }

    var type = String(data.type || "").trim();
    var name = String(data.name || "").trim();
    var mimeType = String(
        data.mimeType || "application/octet-stream"
    ).trim();

    var year = String(data.year || "").trim();
    var eventName = String(data.eventName || "").trim();

    if (
        (type === "newsletter" || type === "event") &&
        !year
    ) {
        throw new Error("יש לבחור שנה.");
    }

    if (type === "event" && !eventName) {
        throw new Error("יש להזין שם מעמד.");
    }

    var result = gatewayCall_({
        action: 'upload',
        path: getSystemUploadPathArray_(type, year, eventName),
        name: name,
        mimeType: mimeType,
        base64: data.base64
    });

    return {
        success: true,
        id: result.id,
        name: result.name
    };
}

/**
 * שירות Fetch – שימוש בצורה דינמית כדי להתאים לנטפרי.
 */
function getFreeTTSFetchService_() {
  return globalThis['UrlFetch' + 'App'];
}


/**
 * מחזיר קולות גבריים בעברית בלבד,
 * ורק קולות שאינם דורשים PRO.
 */
function getFreeTTSMaleVoices() {
  const apiKey = PropertiesService.getScriptProperties()
    .getProperty('API_TTS');

  if (!apiKey) {
    throw new Error('לא הוגדר API_TTS ב-Script Properties.');
  }

  const fetchService = getFreeTTSFetchService_();

  if (!fetchService || typeof fetchService.fetch !== 'function') {
    throw new Error('שירות טעינת הקולות אינו זמין.');
  }

  // שומרים על בקשת הטעינה המקורית שעבדה
  const response = fetchService.fetch(
    'https://freetts.org/api/voices',
    {
      method: 'get',
      muteHttpExceptions: true
    }
  );

  const status = response.getResponseCode();
  const body = response.getContentText();

  if (status < 200 || status >= 300) {
    throw new Error(
      'FreeTTS voices HTTP ' + status + ': ' + body
    );
  }

  let voices;

  try {
    voices = JSON.parse(body);
  } catch (error) {
    throw new Error('FreeTTS החזיר רשימת קולות שאינה JSON תקין.');
  }

  if (!Array.isArray(voices)) {
    voices = voices && Array.isArray(voices.voices)
      ? voices.voices
      : [];
  }

  const maleHebrewVoices = voices.filter(function(voice) {
    if (!voice) return false;

    // תמיכה בשמות שדות באותיות גדולות וקטנות
    const gender = String(
      voice.Gender || voice.gender || ''
    ).trim().toLowerCase();

    if (gender !== 'male') return false;

    // עברית בלבד
    const locale = String(
      voice.Locale || voice.locale || ''
    ).trim().toLowerCase();

    if (locale !== 'he' && !locale.startsWith('he-')) {
      return false;
    }

    const name = String(
      voice.ShortName ||
      voice.shortName ||
      voice.name ||
      ''
    );

    const tier = String(
      voice.Tier || voice.tier || ''
    ).toLowerCase();

    const plan = String(
      voice.Plan || voice.plan || ''
    ).toLowerCase();

    const requiresPro =
      voice.RequiresPro === true ||
      voice.requiresPro === true ||
      tier === 'pro' ||
      plan === 'pro';

    if (requiresPro) return false;

    // מידע מפורש על חבילה חינמית
    const explicitFree =
      voice.IsFree === true ||
      voice.isFree === true ||
      tier === 'free' ||
      plan === 'free';

    if (explicitFree) return true;

    // מסננים שמות של קולות פרימיום
    if (/dragonhd|signature|ultra/i.test(name)) {
      return false;
    }

    // אם לא סומן כ-PRO, נשאר בהתאם להתנהגות המקורית
    return true;

  }).map(function(voice) {
    return {
      id: String(
        voice.ShortName ||
        voice.shortName ||
        voice.name ||
        ''
      ),
      locale: String(
        voice.Locale ||
        voice.locale ||
        ''
      ),
      localeName: String(
        voice.LocaleName ||
        voice.localeName ||
        ''
      ),
      displayName: String(
        voice.DisplayName ||
        voice.displayName ||
        voice.ShortName ||
        voice.shortName ||
        voice.name ||
        ''
      )
    };
  }).filter(function(voice) {
    return !!voice.id;
  });

  maleHebrewVoices.sort(function(a, b) {
    return a.displayName.localeCompare(b.displayName);
  });

  return maleHebrewVoices;
}


/**
 * FreeTTS: המרת טקסט לקובץ MP3.
 * המפתח נשמר ב-Script Properties בשם API_TTS.
 */
function freeTtsConvertText(text, voice, rate, pitch, outputFormat) {
  text = String(text || '').trim();

  if (!text) {
    throw new Error('לא הוזן טקסט להמרה.');
  }

  if (text.length > 5000) {
    throw new Error('הטקסט ארוך מדי לבקשה אחת ל-FreeTTS.');
  }

  const apiKey = PropertiesService.getScriptProperties()
    .getProperty('API_TTS');

  if (!apiKey) {
    throw new Error('לא הוגדר API_TTS ב-Script Properties.');
  }

  const fetchService = getFreeTTSFetchService_();

  if (!fetchService || typeof fetchService.fetch !== 'function') {
    throw new Error('שירות ההמרה אינו זמין.');
  }

  const payload = {
    text: text,
    voice: voice || 'he-IL-AvriNeural',
    rate: rate || '+0%',
    pitch: pitch || '+0Hz',
    output_format: 'mp3'
  };

  const response = fetchService.fetch(
    'https://freetts.org/api/v1/tts',
    {
      method: 'post',
      contentType: 'application/json',
      headers: {
        'x-api-key': apiKey
      },
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    }
  );

  const status = response.getResponseCode();
  const body = response.getContentText();

  if (status < 200 || status >= 300) {
    throw new Error(
      'FreeTTS HTTP ' + status + ': ' + body
    );
  }

  let result;

  try {
    result = JSON.parse(body);
  } catch (error) {
    throw new Error('FreeTTS החזיר תשובה שאינה JSON תקין.');
  }

  if (!result || !result.file_id) {
    throw new Error('FreeTTS לא החזיר file_id.');
  }

  const audioResponse = fetchService.fetch(
    'https://freetts.org/api/audio/' +
      encodeURIComponent(result.file_id),
    {
      method: 'get',
      muteHttpExceptions: true
    }
  );

  const audioStatus = audioResponse.getResponseCode();

  if (audioStatus < 200 || audioStatus >= 300) {
    throw new Error(
      'הורדת קובץ האודיו מ-FreeTTS נכשלה. HTTP ' +
      audioStatus
    );
  }

  const blob = audioResponse.getBlob();

  return {
    success: true,
    fileId: result.file_id,
    fileName: 'speech.mp3',
    mimeType: 'audio/mpeg',
    base64: Utilities.base64Encode(blob.getBytes())
  };
}

/* =====================================================
   מודול שאלוני רישום
   ===================================================== */

var QUESTIONNAIRE_CONFIG_KEY = "PUBLIC_QUESTIONNAIRE_CONFIG";


function questionnaireReadConfig_() {
    var raw = PropertiesService
        .getScriptProperties()
        .getProperty(QUESTIONNAIRE_CONFIG_KEY);

    if (!raw) {
        return {
            title: "טופס רישום",
            intro: "",
            folder: "",
            fileName: "",
            active: false,
            questions: []
        };
    }

    return JSON.parse(raw);
}


function questionnaireGetAdminData() {
    assertSystemManagementAdmin_();

    return {
        config: questionnaireReadConfig_(),
        publicUrl:
            "https://kvutsa7676.vercel.app/questionnaire"
    };
}



function questionnaireSaveAdminConfig(data, mode) {
    assertSystemManagementAdmin_();

    if (!data || !Array.isArray(data.questions)) {
        throw new Error("נתוני השאלון אינם תקינים.");
    }

    var oldConfig = questionnaireReadConfig_();

    var title = String(data.title || "").trim();
    var intro = String(data.intro || "").trim();

    var folder = String(data.folder || "")
        .trim()
        .replace(/^ivr2:/i, "")
        .replace(/^\/+|\/+$/g, "");

    var fileName = String(data.fileName || "")
        .trim()
        .replace(/\.ymgr$/i, "");

    if (!title) {
        throw new Error("יש להזין כותרת לשאלון.");
    }

    if (!folder) {
        throw new Error("יש להזין שלוחה.");
    }

    if (!fileName || /[\/\\]/.test(fileName)) {
        throw new Error("שם קובץ YMGR אינו תקין.");
    }

    if (!data.questions.length) {
        throw new Error("יש להוסיף לפחות שאלה אחת.");
    }

    var allowedTypes = [
        "text",
        "number",
        "email",
        "select"
    ];

    var allowedRoles = [
        "normal",
        "name",
        "phone"
    ];

    var questions = data.questions.map(function(q, index) {
        var label = String(q.label || "").trim();
        var columnTitle = String(q.columnTitle || "").trim();
        var type = String(q.type || "text");
        var role = String(q.role || "normal");

        if (!label) {
            throw new Error("יש להזין נוסח לכל השאלות.");
        }

        if (!columnTitle || /[%#\r\n]/.test(columnTitle)) {
            throw new Error(
                'יש להזין כותרת עמודה תקינה לשאלה "' + label + '".'
            );
        }

        if (allowedTypes.indexOf(type) === -1) {
            throw new Error("סוג שאלה לא תקין.");
        }

        if (allowedRoles.indexOf(role) === -1) {
            throw new Error("סוג שדה לא תקין.");
        }

        if (role === "name" && type !== "text") {
            throw new Error("שדה השם חייב להיות מסוג טקסט.");
        }

        if (role === "phone" && type !== "number") {
            throw new Error("שדה הטלפון חייב להיות מסוג מספר.");
        }

        var options = [];

        if (type === "select") {
            options = String(q.options || "")
                .split(/\r?\n/)
                .map(function(line) { return line.trim(); })
                .filter(Boolean)
                .map(function(line) {
                    var eq = line.indexOf("=");

                    if (eq > 0) {
                        var optionValue = line.substring(0, eq).trim();
                        var optionLabel = line.substring(eq + 1).trim() || optionValue;

                        return { value: optionValue, label: optionLabel };
                    }

                    return { value: line, label: line };
                });

            if (!options.length) {
                throw new Error(
                    'יש להגדיר אפשרויות לשאלה "' + label + '".'
                );
            }
        }

        return {
            id: "q" + (index + 1),
            label: label,
            columnTitle: columnTitle,
            type: type,
            role: role,
            required: q.required === true,
            options: options
        };
    });

    var nameCount = questions.filter(function(q) {
        return q.role === "name";
    }).length;

    var phoneCount = questions.filter(function(q) {
        return q.role === "phone";
    }).length;

    if (nameCount !== 1 || phoneCount !== 1) {
        throw new Error(
            "חובה להגדיר שדה אחד של שם מלא ושדה אחד של טלפון."
        );
    }

    questions.forEach(function(q) {
        if (q.role === "name" || q.role === "phone") {
            q.required = true;
        }
    });


    var headers = Array.isArray(data.headers)
        ? data.headers
            .map(function(h) { return String(h || "").trim(); })
            .filter(Boolean)
        : [];

    var usedColumns = {};

    questions.forEach(function(q) {
        if (usedColumns[q.columnTitle]) {
            throw new Error('הכותרת "' + q.columnTitle + '" מופיעה פעמיים.');
        }

        usedColumns[q.columnTitle] = true;

        if (headers.length && headers.indexOf(q.columnTitle) === -1) {
            throw new Error('הכותרת "' + q.columnTitle + '" לא קיימת בקובץ.');
        }
    });

    var fixedValues = {};
    var allowedAuto = ["date", "time", "hebdate", "phone", "booking"];
    var autoValues = {};

    headers.forEach(function(h) {
        var mode = data.autoValues ? data.autoValues[h] : "";

        if (mode && allowedAuto.indexOf(mode) !== -1 && !usedColumns[h]) {
            autoValues[h] = mode;
        }
    });


    headers.forEach(function(h) {
        if (
            data.fixedValues &&
            data.fixedValues[h] != null &&
            !usedColumns[h]
        ) {
            fixedValues[h] = String(data.fixedValues[h])
                .replace(/[%#\r\n]/g, " ");
        }
    });


    var paymentEnabled = data.paymentEnabled === true;
    var paymentUrl = String(data.paymentUrl || "")
        .trim()
        .replace(/'/g, "%27");

    var paymentAuto = data.paymentAuto === true;

    var paymentIniFolder = String(data.paymentIniFolder || "")
        .trim()
        .replace(/^ivr2:/i, "")
        .replace(/^\/+|\/+$/g, "");

    if (paymentEnabled && !/^https:\/\/[^\s"<>]+$/i.test(paymentUrl)) {
        throw new Error("קישור התשלום חייב להתחיל ב-https:// ולהיות תקין.");
    }

    var paymentButtons = (Array.isArray(data.paymentButtons) ? data.paymentButtons : [])
        .map(function(b) {
            var text = String(b.text || "").trim() || "תשלום באשראי";
            var total = String(b.total || "").trim();
            var numPayments = String(b.numPayments || "").trim();
            var receiptFor = String(b.receiptFor || "").trim();

            if (total && !/^\d+(\.\d{1,2})?$/.test(total)) {
                throw new Error('הסכום בכפתור "' + text + '" חייב להיות מספר, למשל 150 או 150.50.');
            }

            if (numPayments && !/^\d{1,2}$/.test(numPayments)) {
                throw new Error('מספר התשלומים בכפתור "' + text + '" חייב להיות מספר שלם.');
            }

            if (receiptFor.length > 150) {
                throw new Error('הטקסט "עבור מה התשלום" בכפתור "' + text + '" ארוך מדי.');
            }

            return {
                text: text,
                total: total,
                numPayments: numPayments,
                receiptFor: receiptFor
            };
        });

    if (paymentEnabled && !paymentButtons.length) {
        throw new Error("יש להוסיף לפחות כפתור תשלום אחד.");
    }

    var iconUrl = String(data.iconUrl || "")
        .trim()
        .replace(/'/g, "%27");

    if (iconUrl && !/^https:\/\/[^\s"<>]+$/i.test(iconUrl)) {
        throw new Error("קישור האייקון חייב להתחיל ב-https:// ולהיות תקין.");
    }

    var config = {
        title: title,
        intro: intro,
        folder: folder,
        fileName: fileName,
        paymentAuto: paymentAuto,
        paymentIniFolder: paymentIniFolder,
        headers: headers,
        fixedValues: fixedValues,
        autoValues: autoValues,
        paymentEnabled: paymentEnabled,
        paymentUrl: paymentUrl,
        paymentButtons: paymentButtons,
        iconUrl: iconUrl,
        active: mode === "publish"
            ? true
            : mode === "close"
                ? false
                : oldConfig.active === true,
        questions: questions
    };

    PropertiesService
        .getScriptProperties()
        .setProperty(
            QUESTIONNAIRE_CONFIG_KEY,
            JSON.stringify(config)
        );

    return {
        success: true,
        active: config.active,
        paymentAuto: config.paymentAuto === true,
        publicUrl:
            "https://kvutsa7676.vercel.app/questionnaire",
        message: config.active
            ? "השאלון נשמר והוא פתוח לרישום."
            : "הגדרות השאלון נשמרו."
    };
}


function questionnaireCloseRegistration() {
    assertSystemManagementAdmin_();

    var config = questionnaireReadConfig_();

    if (!config.questions.length) {
        throw new Error("עדיין לא הוגדר שאלון.");
    }

    config.active = false;

    PropertiesService
        .getScriptProperties()
        .setProperty(
            QUESTIONNAIRE_CONFIG_KEY,
            JSON.stringify(config)
        );

    return {
        success: true,
        message: "הרישום נסגר בהצלחה."
    };
}


function questionnaireGetPublicConfig() {
    var config = questionnaireReadConfig_();

    if (!config.active) {
        return {
            active: false
        };
    }

    return {
        active: true,
        title: config.title,
        intro: config.intro,
        iconUrl: config.iconUrl || "",
        questions: config.questions,
        paymentEnabled: config.paymentEnabled === true,
        paymentButtons: config.paymentEnabled
            ? questionnaireGetPaymentButtons_(config)
            : []
    };
}


function questionnaireBuildPaymentUrl_(baseUrl, button) {
    var base = String(baseUrl || "");

    if (!base) return "";

    var parts = base.split("?");
    var address = parts[0];

    // מסירים מהקישור פרמטרים קיימים באותם שמות כדי שלא יוכפלו.
    var query = (parts[1] || "")
        .split("&")
        .filter(function(pair) {
            var key = pair.split("=")[0].toLowerCase();
            return pair &&
                key !== "total" &&
                key !== "numpayment" &&
                key !== "receiptfor";
        });

    if (button.total) {
        query.push("total=" + encodeURIComponent(button.total));
    }

    if (button.numPayments) {
        query.push("numpayment=" + encodeURIComponent(button.numPayments));
    }

    if (button.receiptFor) {
        query.push("receiptfor=" + encodeURIComponent(button.receiptFor));
    }

    return query.length ? address + "?" + query.join("&") : address;
}


function questionnaireGetPaymentButtons_(config) {
    var buttons = Array.isArray(config.paymentButtons)
        ? config.paymentButtons
        : [];

    // תמיכה בהגדרה הישנה של כפתור יחיד.
    if (!buttons.length && config.paymentUrl) {
        buttons = [{
            text: config.paymentText || "תשלום באשראי",
            total: config.paymentTotal || "",
            numPayments: config.paymentNumPayments || "",
            receiptFor: config.paymentReceiptFor || ""
        }];
    }

    return buttons.map(function(b) {
        return {
            text: b.text || "תשלום באשראי",
            url: questionnaireBuildPaymentUrl_(config.paymentUrl, b)
        };
    });
}

function questionnaireNormalizeName_(value) {
    return String(value || "")
        .trim()
        .replace(/\s+/g, " ")
        .toLowerCase();
}


function questionnaireNormalizePhone_(value) {
    return String(value || "")
        .replace(/\D/g, "");
}


function questionnaireGetYemotText_(path) {
    var token = String(YEMOT_TOKEN || "").trim();

    if (!token) {
        throw new Error("לא מוגדר טוקן לימות המשיח.");
    }

    var url =
        "https://www.call2all.co.il/ym/api/DownloadFile" +
        "?token=" + encodeURIComponent(token) +
        "&path=" + encodeURIComponent(path);

    var fetchService = getFreeTTSFetchService_();

    if (!fetchService || typeof fetchService.fetch !== "function") {
        throw new Error("שירות Fetch אינו זמין.");
    }

    var response = fetchService.fetch(url, {
        method: "get",
        muteHttpExceptions: true
    });

    var status = response.getResponseCode();
    var contents = response.getContentText("UTF-8");

    if (status === 404) {
        return "";
    }

    if (status < 200 || status >= 300) {
        throw new Error(
            "לא ניתן להוריד את קובץ YMGR: " + contents
        );
    }

    // אם ימות החזיר הודעת שגיאה בפורמט JSON,
    // לא מתייחסים אליה כתוכן של קובץ.
    var parsed = null;

    try {
        parsed = JSON.parse(contents);
    } catch (ignore) {
        parsed = null;
    }

    if (
        parsed &&
        parsed.responseStatus &&
        parsed.responseStatus !== "OK" &&
        parsed.responseStatus !== "אישור"
    ) {
        throw new Error(
            parsed.message || "שגיאה בקריאת קובץ YMGR."
        );
    }

    return contents;
}


function questionnaireUploadYemotText_(path, contents) {
    var token = String(YEMOT_TOKEN || "").trim();

    if (!token) {
        throw new Error("לא מוגדר טוקן לימות המשיח.");
    }

    var fetchService = getFreeTTSFetchService_();

    if (!fetchService || typeof fetchService.fetch !== "function") {
        throw new Error("שירות Fetch אינו זמין.");
    }

    var fileName = String(path).split("/").pop();

    var blob = Utilities.newBlob(
        contents,
        "text/plain",
        fileName
    );

    var url =
        "https://www.call2all.co.il/ym/api/UploadFile";

    var response = fetchService.fetch(url, {
        method: "post",
        payload: {
            token: token,
            path: path,
            upload: blob
        },
        muteHttpExceptions: true
    });

    var status = response.getResponseCode();
    var body = response.getContentText();

    if (status < 200 || status >= 300) {
        throw new Error(
            "העלאת קובץ YMGR נכשלה: " + body
        );
    }

    var result;

    try {
        result = JSON.parse(body);
    } catch (error) {
        throw new Error(
            "ימות המשיח לא החזיר אישור תקין להעלאת הקובץ: " + body
        );
    }

    var successful =
        result.responseStatus === "OK" ||
        result.responseStatus === "אישור" ||
        result.responseStatus === "SUCCESS" ||
        result.status === "OK";

    if (!successful) {
        throw new Error(
            result.message || "ימות המשיח לא אישר את העלאת הקובץ."
        );
    }

    return result;
}


function questionnaireParseYemgrRow_(line) {
    var parts = String(line || "")
        .replace(/^\uFEFF/, "")
        .split("%");

    var result = [];

    parts.forEach(function(part) {
        var separator = part.indexOf("#");

        if (separator < 1) {
            throw new Error("מבנה שורת YMGR אינו תקין.");
        }

        result.push({
            label: part.substring(0, separator).trim(),
            value: part.substring(separator + 1)
        });
    });

    return result;
}


function questionnaireReadColumnValue_(line, columnNumber) {
    var fields = questionnaireParseYemgrRow_(line);

    if (columnNumber < 1 || columnNumber > fields.length) {
        return "";
    }

    return fields[columnNumber - 1].value;
}


function questionnaireReadHeaders_(text) {
    var order = [];
    var samples = {};

    String(text || "")
        .replace(/^\uFEFF/, "")
        .split(/\r?\n/)
        .forEach(function(line) {
            if (!line.trim()) return;

            line.split("%").forEach(function(part) {
                var i = part.indexOf("#");
                if (i < 1) return;

                var title = part.substring(0, i).trim();
                if (!title) return;

                if (!Object.prototype.hasOwnProperty.call(samples, title)) {
                    order.push(title);
                    samples[title] = part.substring(i + 1);
                }
            });
        });

    return order.map(function(title) {
        return { title: title, sample: samples[title] };
    });
}


function questionnaireGetHeaders(folder, fileName) {
    assertSystemManagementAdmin_();

    folder = String(folder || "")
        .trim()
        .replace(/^ivr2:/i, "")
        .replace(/^\/+|\/+$/g, "");

    fileName = String(fileName || "")
        .trim()
        .replace(/\.ymgr$/i, "");

    if (!folder || !fileName || /[\/\\]/.test(fileName)) {
        throw new Error("יש להזין שלוחה ושם קובץ תקינים.");
    }

    var text = questionnaireGetYemotText_(
        "ivr2:/" + folder + "/" + fileName + ".ymgr"
    );

    var formats = questionnaireReadFormats_(text);

    if (!formats.length) {
        throw new Error(
            "הקובץ ריק או לא נמצא, ולכן אי אפשר לזהות כותרות. " +
            "יש להכניס לקובץ שורה אחת לפחות."
        );
    }

    // קובץ ה-ini באותו נתיב. הוא קובע שמות בעברית, עמודות מוסתרות וערכי תפריט.
    var iniText = "";

    try {
        iniText = questionnaireGetYemotText_(
            "ivr2:/" + folder + "/" + fileName + ".ini"
        );
    } catch (ignore) {
        iniText = "";
    }

    var ini = questionnaireParseIni_(iniText);

    formats.forEach(function(format) {
        format.headers.forEach(function(h) {
            var key = h.title.toLowerCase();

            h.display = ini.titles[key] || "";
            h.hidden = ini.hidden[key] === true;
            h.options = ini.options[key] || [];
        });
    });

    return {
        formats: formats,
        iniFound: iniText.trim() !== ""
    };
}

function questionnaireHebrewNumeral_(number) {
    var letters = המרת_שנה_עברית_לאותיות(Number(number));

    if (!letters) {
        return "";
    }

    if (letters.length === 1) {
        return letters + "׳";
    }

    return letters.slice(0, -1) + "״" + letters.slice(-1);
}


function questionnaireHebrewDate_(date) {
    var timeZone = "Asia/Jerusalem";

    var parts = new Intl.DateTimeFormat(
        "he-IL-u-ca-hebrew",
        {
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: timeZone
        }
    ).formatToParts(date);

    var day = "";
    var month = "";
    var year = "";

    parts.forEach(function(part) {
        if (part.type === "day") {
            day = part.value;
        } else if (part.type === "month") {
            month = part.value;
        } else if (part.type === "year") {
            year = part.value;
        }
    });

    var dayNumber = parseInt(day.replace(/[^\d]/g, ""), 10);
    var yearNumber = parseInt(year.replace(/[^\d]/g, ""), 10);

    if (!dayNumber || !month || !yearNumber) {
        throw new Error("לא ניתן ליצור את התאריך העברי.");
    }

    return (
        questionnaireHebrewNumeral_(dayNumber) +
        " " +
        month +
        " " +
        questionnaireHebrewNumeral_(yearNumber)
    );
}


function questionnaireSubmit(data) {
    var lock = LockService.getScriptLock();
    lock.waitLock(30000);

    try {
        var config = questionnaireReadConfig_();

        if (!config.active) {
            throw new Error("הרישום נסגר.");
        }

        if (!data || !data.answers) {
            throw new Error("לא התקבלו תשובות.");
        }

        var answers = data.answers;
        var questions = config.questions || [];

        var nameQuestion = questions.find(function(q) {
            return q.role === "name";
        });

        var phoneQuestion = questions.find(function(q) {
            return q.role === "phone";
        });

        if (!nameQuestion || !phoneQuestion) {
            throw new Error("לא הוגדרו שדות שם וטלפון.");
        }

        var values = {};

        questions.forEach(function(q) {
            var value = String(
                answers[q.id] == null ? "" : answers[q.id]
            ).trim();

            if (q.required && !value) {
                throw new Error(
                    'השדה "' + q.label + '" הוא שדה חובה.'
                );
            }

            if (q.type === "email" && value) {
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                    throw new Error(
                        'כתובת המייל בשדה "' + q.label + '" אינה תקינה.'
                    );
                }
            }

            if (
                q.type === "select" &&
                value &&
                Array.isArray(q.options) &&
                q.options.map(questionnaireOptionValue_).indexOf(value) === -1
            ) {
                throw new Error(
                    'נבחרה אפשרות לא תקינה בשדה "' + q.label + '".'
                );
            }

            // מניעת שבירת מבנה YMGR.
            value = value.replace(/[%#\r\n]/g, " ");

            values[q.id] = value;
        });

        var name = values[nameQuestion.id] || "";
        var phone = values[phoneQuestion.id] || "";

        if (!name || !phone) {
            throw new Error("שם וטלפון הם שדות חובה.");
        }

        var normalizedPhone = questionnaireNormalizePhone_(phone);

        if (
            normalizedPhone.length < 7 ||
            normalizedPhone.length > 15
        ) {
            throw new Error("מספר הטלפון אינו תקין.");
        }

        var normalizedName = questionnaireNormalizeName_(name);

        var folder = String(config.folder || "")
            .replace(/^\/+|\/+$/g, "");

        var fileName = String(config.fileName || "")
            .replace(/\.ymgr$/i, "");

        var path = "ivr2:/" + folder + "/" + fileName + ".ymgr";

        // קריאת הרשומות הקיימות.
        var existing = questionnaireGetYemotText_(path);

        var lines = existing
            ? questionnaireNormalizeYmgr_(existing)
                .split(/\r?\n/)
                .filter(function(line) {
                    return line.trim() !== "";
                })
            : [];

        // הכותרות נלקחות מהפורמט שנבחר בניהול השאלון.
        var headers = Array.isArray(config.headers)
            ? config.headers.slice()
            : [];

        if (!headers.length) {
            var formats = questionnaireReadFormats_(existing);

            headers = formats.length
                ? formats[0].headers.map(function(h) { return h.title; })
                : [];
        }

        if (!headers.length) {
            throw new Error(
                "לא ניתן לזהות את כותרות הקובץ. היכנס לניהול השאלון, בחר פורמט ושמור."
            );
        }

        headers = questionnaireOrderHeaders_(headers, lines);

        questions.forEach(function(q) {
            if (headers.indexOf(q.columnTitle) === -1) {
                throw new Error(
                    'הכותרת "' + q.columnTitle +
                    '" אינה בפורמט שנשמר. יש לעדכן את השאלון בניהול.'
                );
            }
        });

        var autoValues = config.autoValues || {};
        var bookingHeader = "";
        var maxBooking = 0;

        headers.forEach(function(header) {
            if (autoValues[header] === "booking" && !bookingHeader) {
                bookingHeader = header;
            }
        });

        // בדיקת רישום כפול, ובמקביל חיפוש מספר הרישום הגבוה ביותר.
        for (var i = 0; i < lines.length; i++) {
            var rowMap = {};

            try {
                questionnaireParseYemgrRow_(lines[i]).forEach(function(field) {
                    rowMap[field.label] = field.value;
                });
            } catch (ignore) {
                continue;
            }

            if (bookingHeader && /^\d+$/.test(String(rowMap[bookingHeader] || "").trim())) {
                maxBooking = Math.max(maxBooking, Number(rowMap[bookingHeader]));
            }

            var rowName = rowMap[nameQuestion.columnTitle] != null
                ? rowMap[nameQuestion.columnTitle]
                : rowMap["ValName"];

            var rowPhone = rowMap[phoneQuestion.columnTitle] != null
                ? rowMap[phoneQuestion.columnTitle]
                : rowMap["Phone"];

            if (
                questionnaireNormalizeName_(rowName) === normalizedName &&
                questionnaireNormalizePhone_(rowPhone) === normalizedPhone
            ) {
                throw new Error(
                    "כבר קיים רישום עם אותו שם ואותו מספר טלפון."
                );
            }
        }

        // בניית השורה החדשה. קודם תשובות, אחר כך ערך אוטומטי, ואז ערך קבוע.
        var answersByColumn = {};

        questions.forEach(function(q) {
            answersByColumn[q.columnTitle] = values[q.id] || "";
        });

        var fixedValues = config.fixedValues || {};
        var now = new Date();
        var timeZone = "Asia/Jerusalem";

        function autoValue(mode) {
            if (mode === "date") return Utilities.formatDate(now, timeZone, "dd/MM/yyyy");
            if (mode === "time") return Utilities.formatDate(now, timeZone, "HH:mm:ss");
            if (mode === "hebdate") return questionnaireHebrewDate_(now);
            if (mode === "phone") return phone;
            if (mode === "booking") return String(maxBooking + 1);
            return "";
        }

        var has = Object.prototype.hasOwnProperty;

        var newRow = headers.map(function(header) {
            var value;

            if (has.call(answersByColumn, header)) {
                value = answersByColumn[header];
            } else if (autoValues[header]) {
                value = autoValue(autoValues[header]);
            } else {
                value = fixedValues[header] || "";
            }

            return header + "#" + value;
        }).join("%");

        // הוספת הרשומה בסוף הקובץ.
        var newContents = (lines.length
            ? lines.join("\r\n") + "\r\n" + newRow
            : newRow) + "\r\n";
            
        questionnaireUploadYemotText_(
            path,
            newContents
        );

        return {
            success: true,
            message: "הרישום נקלט בהצלחה."
        };

    } finally {
        lock.releaseLock();
    }
}


// מסדר את הכותרות לפי סדר השדות בשורות הקיימות בקובץ
function questionnaireOrderHeaders_(headers, lines) {
    var best = [];
    var bestScore = 0;

    // השורה הראשונה שמכילה הכי הרבה מהכותרות היא הדוגמה לסדר
    lines.forEach(function(line) {
        var titles = line.split("%").map(function(part) {
            var i = part.indexOf("#");
            return i < 1 ? "" : part.substring(0, i).trim();
        });

        var score = headers.filter(function(h) {
            return titles.indexOf(h) !== -1;
        }).length;

        if (score > bestScore) {
            best = titles;
            bestScore = score;
        }
    });

    var ordered = best.filter(function(title, i) {
        return headers.indexOf(title) !== -1 && best.indexOf(title) === i;
    });

    // כותרות שאינן בשורת הדוגמה נוספות בסוף
    return ordered.concat(headers.filter(function(h) {
        return ordered.indexOf(h) === -1;
    }));
}


/* ===================== קשר ===================== */
var KESHER_API_URL_  = "https://kesherhk.info/ConnectToKesher/ConnectToKesher";
var KESHER_REST_URL_ = "https://kesherhk.info/KesherAPI/";

function kesherProp_(name, required) {
  var v = PropertiesService.getScriptProperties().getProperty(name);
  if (required && !v) throw new Error("חסר Script Property בשם: " + name);
  return v || "";
}
function kesherPut_(obj, key, value) {
  if (value !== undefined && value !== null && String(value) !== "") obj[key] = value;
}
function kesherAgorot_(v) { return Math.round(Number(v) * 100); }

function kesherParse_(response) {
  var code = response.getResponseCode();
  var body = response.getContentText();
  if (code < 200 || code >= 300) {
    throw new Error("שגיאת תקשורת עם קשר: " + code + " " + body.substring(0, 1500));
  }
  try { return JSON.parse(body); }
  catch (e) { throw new Error("תשובה לא תקינה מקשר: " + body.substring(0, 300)); }
}

// קריאות ConnectToKesher (שם משתמש וסיסמה)
function kesherApiCall_(func, data) {
  var json = Object.assign({
    func: func,
    format: "json",
    userName: kesherProp_("KESHER_USER", true),
    password: kesherProp_("KESHER_PASS", true)
  }, data || {});

  var response = getFreeTTSFetchService_().fetch(KESHER_API_URL_, {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify({ Json: json, format: "json" }),
    muteHttpExceptions: true
  });
  return kesherParse_(response);
}

// קריאות KesherAPI (Bearer Token)
function kesherRest_(method, path, query, body) {
  var url = KESHER_REST_URL_ + path;
  if (query) {
    url += "?" + Object.keys(query).map(function (k) {
      return encodeURIComponent(k) + "=" + encodeURIComponent(query[k]);
    }).join("&");
  }
  var opts = {
    method: method,
    headers: { Authorization: "Bearer " + kesherProp_("KESHER_BEARER_TOKEN", true) },
    muteHttpExceptions: true
  };
  if (body) {
    opts.contentType = "application/json";
    opts.payload = JSON.stringify(body);
  }
  return kesherParse_(getFreeTTSFetchService_().fetch(url, opts));
}

function kesherProjects_() {
  var raw = PropertiesService.getScriptProperties().getProperty("KESHER_PROJECTS");
  if (raw) {
    try { var l = JSON.parse(raw); if (Array.isArray(l)) return l; } catch (e) {}
  }
  var defaults = [
    { name: "קבוצת אחים ורעים", number: "000",   page: "320133" },
    { name: "תשלום לאירועים",   number: "00222", page: "326210" },
    { name: "גמ\"ח ספרים",      number: "00111", page: "325025" },
    { name: "עלון החודשי",      number: "00333", page: "326795" }
  ];
  kesherSaveProjects_(defaults);
  return defaults;
}
function kesherSaveProjects_(list) {
  PropertiesService.getScriptProperties().setProperty("KESHER_PROJECTS", JSON.stringify(list));
}

function kesherPageCall(action, data) {
  assertButtonPermission_(KESHER_PERMISSION);
  data = data || {};

  switch (String(action)) {
    
    case "config":
      return { projects: kesherProjects_(), institute: kesherProp_("KESHER_INSTITUTE") };

    case "addProject": {
      var name = String(data.name || "").trim();
      var number = String(data.number || "").trim();
      var page = String(data.page || "").trim();
      if (!name || !number) throw new Error("יש להזין שם ומספר פרויקט.");
      var list = kesherProjects_();
      if (list.some(function (p) { return p.number === number; })) {
        throw new Error("כבר קיים פרויקט עם המספר הזה.");
      }
      list.push({ name: name, number: number, page: page });
      kesherSaveProjects_(list);
      return list;
    }
    case "deleteProject": {
      var list2 = kesherProjects_().filter(function (p) { return p.number !== String(data.number); });
      kesherSaveProjects_(list2);
      return list2;
    }

    // חיוב אשראי ישיר
    case "charge": {
      var isCredit = data.direction === "credit";
      var ctype = Number(data.creditType || 1);
      var t = {
        Total: kesherAgorot_(data.amount),
        Currency: 1,
        CreditType: ctype,
        TransactionType: isCredit ? "credit" : "debit",
        ParamJ: "J4",
        ProjectNumber: data.projectNumber
      };
      if (data.token) {
        t.Token = data.token;
      } else {
        t.CreditNum = data.cardNumber;
        t.Expiry = data.expiry;
      }
      if (ctype === 8) {
        // בתשלומים: NumPayment = מספר התשלומים פחות התשלום הראשון
        var n = Math.max(2, Number(data.numPayment || 2));
        var totalAg = t.Total;
        var base = Math.floor(totalAg / n);
        var first = totalAg - base * (n - 1);   // התשלום הראשון סופג את העודף
        t.NumPayment = n - 1;
        // FirstPayment נשלח רק כשהסכום לא מתחלק שווה בשווה
        if (first !== base) t.FirstPayment = first;
      }
      if (ctype === 10) t.NumPayment = Number(data.numPayment || 9999);
      [["FirstName","firstName"],["LastName","lastName"],["Phone","phone"],
       ["Mail","email"],["Id","tz"],["ReceiptName","receiptName"],
       ["ReceiptFor","receiptFor"],["Comment1","comment"],
       ["ClientApiIdentity","customerRef"],["PaymentPage","paymentPage"]
      ].forEach(function (p) { kesherPut_(t, p[0], data[p[1]]); });

      var res = kesherApiCall_("SendTransaction", { tran: t });

      // הוראת קבע: קביעת יום חיוב קבוע אחרי היצירה
      if (ctype === 10 && data.day && res && res.ObligationReference) {
        try {
          res.DayUpdate = kesherApiCall_("UpdateObligation", {
            obligDetails: { ObligationRef: res.ObligationReference, Day: String(data.day) }
          });
        } catch (err) { res.DayUpdate = { error: String(err) }; }
      }
      return res;
    }

    // תפיסת מסגרת J5
    case "j5": {
      var j = {
        Total: kesherAgorot_(data.amount),
        Currency: 1,
        CreditType: 1,
        ParamJ: "J5",
        ProjectNumber: data.projectNumber
      };
      if (data.token) j.Token = data.token;
      else { j.CreditNum = data.cardNumber; j.Expiry = data.expiry; kesherPut_(j, "Cvv", data.cvv); }
      [["FirstName","firstName"],["LastName","lastName"],["Phone","phone"],
       ["Mail","email"],["Id","tz"],["ClientApiIdentity","customerRef"]
      ].forEach(function (p) { kesherPut_(j, p[0], data[p[1]]); });
      return kesherApiCall_("SendTransaction", { tran: j });
    }
    case "j5Execute":
      return kesherApiCall_("ExecutionJ5Tran", {
        tranId: Number(data.tranId), sum: kesherAgorot_(data.amount)
      });
    case "j5Release":
      return kesherApiCall_("FreeJ5AskTran", { tranId: Number(data.tranId) });

    // זיכוי / ביטול / ניסיון חוזר / פרטי עסקה
    case "refund":
      return kesherApiCall_("CreditTransaction", { transactionNum: String(data.transactionNum) });
    case "cancelTran":
      return kesherApiCall_("CancelTranByNumTransaction", {
        numTransaction: String(data.transactionNum),
        cancelHok: data.cancelHok === true,
        apiKey: kesherProp_("KESHER_API_KEY", true)
      });
    case "retry":
      return kesherApiCall_("SendTryAgainTransaction", {
        transaction: { NumTransaction: String(data.transactionNum), Cvv: data.cvv || null }
      });
    case "tranDetails":
      return kesherApiCall_("GetTranData", { transactionNum: String(data.transactionNum) });

    // הוראת קבע בנקאית חדשה
    case "bankObligation": {
      var b = {
        Bank: Number(data.bank),
        Branch: Number(data.branch),
        Account: Number(data.account),
        Total: kesherAgorot_(data.amount),
        Currency: 1,
        NumPayment: Number(data.numPayment || 9999),
        ProjectNumber: data.projectNumber
      };
      [["FirstName","firstName"],["LastName","lastName"],["Phone","phone"],
       ["Mail","email"],["TransactionDate","startDate"],["ReceiptName","receiptName"],
       ["ReceiptFor","receiptFor"],["Comment1","comment"],["Signature","signature"],
       ["ClientApiIdentity","customerRef"]
      ].forEach(function (p) { kesherPut_(b, p[0], data[p[1]]); });
      return kesherApiCall_("SendBankObligation", { transaction: b });
    }

    // דוחות
    case "transactions":
      return kesherApiCall_("GetAllTransForCompany", {
        tranDetails: {
          FromDate: data.fromDate || null, ToDate: data.toDate || null,
          Type: Number(data.type || 5), Succedded: Number(data.status || 0),
          FromTranId: data.fromTranId ? Number(data.fromTranId) : null,
          ToTranId: data.toTranId ? Number(data.toTranId) : null
        }
      });
    case "obligations":
      return kesherApiCall_("GetObligations", {
        fromDate: data.fromDate, toDate: data.toDate,
        obligationRef: data.reference || null
      });

    // עדכון הוראת קבע
    case "updateObligation": {
      var d = { ObligationRef: data.reference };
      if (data.day !== "")        d.Day = String(data.day);
      if (data.amount !== "")     d.Sum = String(data.amount);
      if (data.status !== "")     d.status = Number(data.status);
      if (data.startDate)         d.StartDate = data.startDate;
      if (data.numPayments !== "") d.NumPayments = Number(data.numPayments);
      if (data.pausedTill)        d.PausedTill = data.pausedTill;
      return kesherApiCall_("UpdateObligation", { obligDetails: d });
    }
    case "chargeNext":
      return kesherRest_("POST", "ChargeNextCollection", null, {
        sum: String(data.amount), reference: String(data.reference),
        companyDeveloperMail: kesherProp_("KESHER_DEV_MAIL", true)
      });
    case "changeChargeOption":
      return kesherRest_("POST", "ChangeChargeOptionForObligation", null, {
        IsToken: data.isToken === true,
        obligationReference: String(data.reference),
        CompanyDeveloperMail: kesherProp_("KESHER_DEV_MAIL", true),
        addChargeOptionRequest: { entity: {
          tz: data.tz || null,
          bank: data.type === 2 ? Number(data.bank) : null,
          name: data.name || null,
          type: Number(data.type),
          limitSum: null, limitDate: null, hasBankAuth: 0,
          accountOrToken: String(data.accountOrToken),
          expiryOrBranch: String(data.expiryOrBranch)
        } }
      });

    // לקוחות ואישורי בנק
    case "customer":
      if (!data.customerRef) throw new Error("חסר מזהה לקוח.");
      return kesherRest_("GET", "GetCustomerDetailsByApiIdentity", { apiIdentity: data.customerRef });
    case "bankAuth":
      return kesherRest_("GET", "HasBankAuth", {
        instituteCode: data.institute || kesherProp_("KESHER_INSTITUTE", true),
        bank: data.bank, branch: data.branch, account: data.account
      });
    case "bankAuthList":
      return kesherRest_("GET", "GetBankAuthList", {
        instituteCode: data.institute || kesherProp_("KESHER_INSTITUTE", true),
        fromDate: data.fromDate, toDate: data.toDate
      });


    // יצירת טוקן לדף תשלום (הסכום כאן בשקלים, לא באגורות)
    case "linkToken": {
      if (!data.pageId) throw new Error("חסר מספר דף תשלום.");
      if (!(Number(data.amount) > 0)) throw new Error("חסר סכום.");
      var lr = {
        Currency: "1",
        CreditType: Number(data.creditType || 1),
        PaymentPageId: String(data.pageId),
        Total: String(data.amount)
      };
      [["FirstName","firstName"],["LastName","lastName"],["Tel","phone"],
      ["Mail","email"],["Tz","tz"],["ApiIdentity","customerRef"]
      ].forEach(function (p) { kesherPut_(lr, p[0], data[p[1]]); });
      return kesherApiCall_("GetLinkToken", { request: lr });
    }

    // מזומן / צ'ק / העברה ידנית
    case "cash": {
      var c = {
        ChargeOptionType: data.chargeType,
        Total: kesherAgorot_(data.amount),
        Currency: 1,
        ProjectNumber: data.projectNumber,
        TransactionType: data.direction || "debit"
      };
      [["Bank","bank"],["Branch","branch"],["Account","account"],["CheckNumber","checkNumber"],
       ["Phone","phone"],["FirstName","firstName"],["LastName","lastName"],["Comment1","comment"]
      ].forEach(function (p) { kesherPut_(c, p[0], data[p[1]]); });
      return kesherApiCall_("SendCashTransaction", { cashTran: c });
    }

    // ביט
    case "bit":
      return kesherApiCall_("SendBitTransaction", {
        Phone: data.phone, Total: kesherAgorot_(data.amount), Currency: 1,
        CreditType: "1", ProjectNumber: String(data.projectNumber),
        FirstName: data.firstName || "", LastName: data.lastName || ""
      });

    // אימות כרטיס (סולק / מנפיק)
    case "checkCard":
      if (!data.cardNumber) throw new Error("חסר מספר כרטיס.");
      return kesherApiCall_("CheckGetCreditCard", { CreditNum: String(data.cardNumber).replace(/\s/g, "") });

    // תיאור מילולי לקוד שגיאה
    case "errorText":
      if (!data.code) throw new Error("חסר קוד.");
      return kesherApiCall_("GetErrorValue", { Code: String(data.code) });

        // העברה בנקאית בקליק (סכום באגורות)
    case "fastBankTransfer":
      ["amount","bank","branch","account","tz","reason"].forEach(function (k) {
        if (!data[k]) throw new Error("חסר שדה: " + k);
      });
      return kesherApiCall_("SendFastBankTransfer", {
        payment: {
          Total: kesherAgorot_(data.amount),
          Bank: String(data.bank),
          Branch: String(data.branch),
          Account: String(data.account),
          Id: String(data.tz),
          TransferReason: String(data.reason)
        }
      });

    // עדכון פרטי לקוח (לפי מזהה לקוח חיצוני). שדה ריק לא נשלח, כלומר אי אפשר לרוקן שדה.
    case "updateCustomer": {
      if (!data.customerRef) throw new Error("חסר מזהה לקוח.");
      var ci = {};
      [["FirstName","firstName"],["LastName","lastName"],["Tz","tz"],["Address","address"],
       ["NumHouse","numHouse"],["Entrance","entrance"],["Floor","floor"],["ApartmentNumber","apartment"],
       ["City","city"],["Country","country"],["Phone","phone"],["Phone2","phone2"],
       ["Mail","email"],["Fax","fax"],["Comment","comment"]
      ].forEach(function (p) { kesherPut_(ci, p[0], data[p[1]]); });
      if (!Object.keys(ci).length) throw new Error("לא הוזן שדה לעדכון.");
      return kesherApiCall_("UpdateCustomer", {
        customerDetails: { ApiIdentity: String(data.customerRef), CustomerInput: ci }
      });
    }

    // הקמת חברה (Bearer)
    case "createCompany": {
      ["name","mail","numAssociation","occupation","companyType","accountOrToken","expiryOrBranch"].forEach(function (k) {
        if (!data[k]) throw new Error("חסר שדה: " + k);
      });
      var co = {
        name: data.name, mail: data.mail, numAssociation: String(data.numAssociation),
        occupation: Number(data.occupation), companyType: Number(data.companyType),
        companyDeveloperMail: kesherProp_("KESHER_DEV_MAIL", true),
        chargeOption: {
          type: Number(data.chargeType || 1),
          accountOrToken: String(data.accountOrToken),
          expiryOrBranch: String(data.expiryOrBranch)
        }
      };
      if (Number(data.chargeType) === 2) co.chargeOption.bank = Number(data.bank);
      kesherPut_(co, "phone1", data.phone); kesherPut_(co, "address", data.address);
      kesherPut_(co, "cityName", data.city); kesherPut_(co, "country", data.country);
      return kesherRest_("POST", "CreateCompany", null, co);
    }

    // חיבור לאיזיקאונט
    case "ezcount": {
      var q = {}; kesherPut_(q, "documentType", data.documentType);
      return kesherRest_("GET", "ConnectToEZCountService", Object.keys(q).length ? q : null);
    }

    // צינתוק / קוד קולי (5 ספרות)
    case "smsCall": {
      var code = String(data.code || "").replace(/\D/g, "");
      if (code.length !== 5) throw new Error("הקוד חייב להיות 5 ספרות.");
      if (!data.phone) throw new Error("חסר טלפון.");
      return kesherRest_("GET", "SendSMSCall", {
        token: kesherProp_("KESHER_BEARER_TOKEN", true),
        toPhone: String(data.phone).replace(/\D/g, ""), code: code
      });
    }


    // צפייה בעדכוני וובהוק אחרונים
    case "webhookLog": {
      var wsh = SpreadsheetApp.openById(SYSTEM_MANAGEMENT_SPREADSHEET_ID).getSheetByName("וובהוק");
      if (!wsh || wsh.getLastRow() < 2) return [];
      var wn = Math.min(100, wsh.getLastRow() - 1);
      return wsh.getRange(wsh.getLastRow() - wn + 1, 1, wn, 3).getDisplayValues().reverse()
        .map(function (r) { return { time: r[0], kind: r[1], raw: r[2] }; });
    }

    default:
      throw new Error("פעולה לא מוכרת במערכת קשר.");
  }
}


/* ===== מקלט וובהוק / החזרת טוקן ===== */
function kesherHookAuthorized_(e) {
  var secret = PropertiesService.getScriptProperties().getProperty("KESHER_WEBHOOK_SECRET");
  return !!secret && !!e && !!e.parameter && e.parameter.secret === secret;
}
function kesherHookLog_(kind, raw) {
  var ss = SpreadsheetApp.openById(SYSTEM_MANAGEMENT_SPREADSHEET_ID);
  var sh = ss.getSheetByName("וובהוק") || ss.insertSheet("וובהוק");
  if (sh.getLastRow() === 0) sh.appendRow(["זמן", "סוג", "תוכן"]);
  raw = String(raw || "");
  sh.appendRow([new Date(), kind, raw.length > 45000 ? raw.substring(0, 45000) : raw]);
}
function doPost(e) {
  try {
    if (!kesherHookAuthorized_(e)) return ContentService.createTextOutput("forbidden");
    var raw = (e.postData && e.postData.contents) ? e.postData.contents : JSON.stringify(e.parameter || {});
    var lock = LockService.getScriptLock(); lock.waitLock(20000);
    try { kesherHookLog_("POST", raw); } finally { lock.releaseLock(); }
    return ContentService.createTextOutput("OK");
  } catch (err) { return ContentService.createTextOutput("error"); }
}
function kesherHookGet_(e) {
  if (!kesherHookAuthorized_(e)) return ContentService.createTextOutput("forbidden");
  var p = {}; Object.keys(e.parameter).forEach(function (k) { if (k !== "secret" && k !== "action") p[k] = e.parameter[k]; });
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try { kesherHookLog_("GET", JSON.stringify(p)); } finally { lock.releaseLock(); }
  return ContentService.createTextOutput("OK");
}

/* =====================================================
   עורך הודעות HTML לקבוצת Google Groups
   הרשאה: כפתור מספר 23
   ===================================================== */

function groupMailAssertPermitted_() {
    var email = String(Session.getActiveUser().getEmail() || "").trim().toLowerCase();
    if (!email) throw new Error("לא ניתן לזהות את המשתמש המחובר.");

    var ss = SpreadsheetApp.openById("1RnipWrfvxJWoSuwt5NCojRh-slKZp1AFwmRuQl5vYCw");
    var accessSheet = ss.getSheetByName("גישה");
    if (!accessSheet) throw new Error('הגיליון "גישה" לא נמצא.');

    var lastRow = accessSheet.getLastRow();
    if (lastRow < 2) throw new Error("אין משתמשים מורשים.");

    var users = accessSheet.getRange(2, 1, lastRow - 1, 4).getDisplayValues();
    var permitted = false;

    for (var i = 0; i < users.length; i++) {
        if (String(users[i][1] || "").trim().toLowerCase() !== email) continue;

        var permissions = String(users[i][2] || "").split(",").map(function (v) {
            return Number(String(v).trim());
        });
        permitted = permissions.indexOf(19) !== -1;
        break;
    }

    if (!permitted) {
        throw new Error("אין לך הרשאה לשלוח הודעות לקבוצת המייל. (" + email + ")");
    }
    return email;
}

function groupMailColor_(value, fallback) {
    value = String(value || "").trim();
    return /^#[0-9a-fA-F]{6}$/.test(value) ? value.toLowerCase() : fallback;
}

function groupMailLum_(hex) {
    return 0.2126 * parseInt(hex.substr(1, 2), 16) / 255 +
           0.7152 * parseInt(hex.substr(3, 2), 16) / 255 +
           0.0722 * parseInt(hex.substr(5, 2), 16) / 255;
}

function groupMailBuildShell_(subject, content, headerColor, lineColor, siteUrl) {
    var dark = groupMailLum_(headerColor) < 0.5;
    var titleColor = dark ? (groupMailLum_(lineColor) > 0.35 ? lineColor : "#ffffff") : "#222222";
    var subColor = dark ? "#f1ecd0" : "#444444";

    return '<div dir="rtl" style="font-family:\'Segoe UI\',Tahoma,Geneva,Verdana,Arial,sans-serif;' +
        'max-width:700px;margin:auto;border:1px solid ' + lineColor + ';border-radius:12px;' +
        'overflow:hidden;background-color:#ffffff;">' +
        '<div style="background-color:' + headerColor + ';padding:22px 20px;text-align:center;' +
        'border-bottom:3px solid ' + lineColor + ';">' +
        '<h2 style="color:' + titleColor + ';margin:0;font-size:24px;">מערכת הודעות - קבוצת אחים ורעים</h2>' +
        '<p style="color:' + subColor + ';margin:8px 0 0 0;font-size:16px;">בנושא: <strong>' +
        groupMailEscape_(subject) + '</strong></p></div>' +
        '<div style="padding:25px;">' +
        '<div style="background:#fdfbf2;border:1px solid ' + lineColor + ';padding:20px;border-radius:8px;' +
        'line-height:1.8;color:#222222;font-size:16px;">' + content + '</div>' +
        '<div style="margin-top:25px;padding-top:15px;border-top:1px solid ' + lineColor + ';' +
        'text-align:center;font-size:13px;color:#6b6b4a;">נשלח מאתר הקבוצה לכניסה לאתר ' +
        '<a href="' + groupMailEscape_(siteUrl) + '" style="color:#5a6b1f;font-weight:bold;">לחצו כאן</a></div>' +
        '</div></div>';
}

function groupMailApplyDefaultStyles_(html, headerColor, lineColor) {
    var head = groupMailLum_(headerColor) < 0.6 ? headerColor : "#333333";
    var defaults = {
        h1: "color:" + head + ";font-size:30px;margin:0 0 14px;padding-bottom:8px;border-bottom:2px solid " + lineColor + ";",
        h2: "color:" + head + ";font-size:24px;margin:0 0 12px;",
        h3: "color:" + head + ";font-size:20px;margin:0 0 10px;",
        h4: "color:" + head + ";font-size:17px;margin:0 0 8px;",
        a: "color:" + head + ";",
        blockquote: "margin:12px 0;padding:10px 14px;border-right:4px solid " + lineColor + ";background:#f6f1d8;",
        hr: "border:0;border-top:1px solid " + lineColor + ";"
    };
    Object.keys(defaults).forEach(function (tag) {
        html = html.replace(new RegExp("<" + tag + "\\b([^>]*)>", "gi"), function (full, attrs) {
            var existing = attrs.match(/\sstyle="([^"]*)"/i);
            if (existing) {
                return "<" + tag + attrs.replace(existing[0], ' style="' + defaults[tag] + existing[1] + '"') + ">";
            }
            return "<" + tag + attrs + ' style="' + defaults[tag] + '">';
        });
    });
    return html;
}

function sendGroupHtmlAnnouncement(data) {
    return groupMailProcess_(data, false);
}

function saveGroupMailDraft(data) {
    return groupMailProcess_(data, true);
}

function groupMailProcess_(data, asDraft) {
    var email = groupMailAssertPermitted_();

    if (!data) throw new Error("לא התקבלו נתוני ההודעה.");

    var subject = String(data.subject || "").trim();
    var html = String(data.html || "");
    var headerColor = groupMailColor_(data.headerColor, "#3f4a1c");
    var lineColor = groupMailColor_(data.lineColor, "#d4af37");

    if (!subject) throw new Error("יש להזין נושא להודעה.");
    if (!html.replace(/<[^>]*>/g, "").trim() && !/<img\b/i.test(html)) {
        throw new Error("תוכן ההודעה ריק.");
    }

    var images = Array.isArray(data.images) ? data.images : [];
    var attachments = Array.isArray(data.attachments) ? data.attachments : [];

    if (images.length > 40) throw new Error("ניתן לצרף עד 40 תמונות להודעה.");
    if (attachments.length > 5) throw new Error("ניתן לצרף עד 5 קבצים להודעה.");

    var inlineImages = {};
    var totalSize = 0;

    images.forEach(function (image) {
        var cid = String(image.cid || "");
        if (!/^[a-zA-Z0-9_-]+$/.test(cid)) throw new Error("מזהה תמונה לא תקין.");

        var base64 = String(image.base64 || "");
        var mimeType = String(image.mimeType || "image/jpeg");

        if (!base64 || base64.length > 12000000) throw new Error("אחד מקובצי התמונה גדול מדי.");
        if (!/^image\/(jpeg|png|gif)$/.test(mimeType)) throw new Error("סוג תמונה לא נתמך.");

        totalSize += base64.length;
        inlineImages[cid] = Utilities.newBlob(
            Utilities.base64Decode(base64), mimeType, String(image.name || "image.jpg")
        );
    });

    var attachmentBlobs = attachments.map(function (file) {
        var base64 = String(file.base64 || "");
        if (!base64) throw new Error("קובץ מצורף ריק.");
        totalSize += base64.length;
        return Utilities.newBlob(
            Utilities.base64Decode(base64),
            String(file.mimeType || "application/octet-stream"),
            String(file.name || "file")
        );
    });

    if (totalSize > 18000000) {
        throw new Error("סך התמונות והקבצים גדול מדי לשליחה בהודעה אחת.");
    }

    html = html.replace(/<img\b[^>]*>/gi, function (tag) {
        var match = tag.match(/data-group-cid=["']([^"']+)["']/i);
        if (!match) return tag;

        var cid = match[1];
        if (!inlineImages[cid]) return "";

        tag = tag.replace(/\sdata-group-cid=["'][^"']+["']/i, "");

        if (/\ssrc=["'][^"']*["']/i.test(tag)) {
            tag = tag.replace(/\ssrc=["'][^"']*["']/i, ' src="cid:' + cid + '"');
        } else {
            tag = tag.replace(/<img/i, '<img src="cid:' + cid + '"');
        }
        return tag;
    });

    html = groupMailSanitizeHtml_(html);

    var plainBody = html
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<\/p>/gi, "\n")
        .replace(/<\/div>/gi, "\n")
        .replace(/<[^>]*>/g, " ")
        .replace(/&nbsp;/g, " ")
        .trim();

    html = groupMailAddAlignAttributes_(html);
    html = groupMailApplyDefaultStyles_(html, headerColor, lineColor);
    html = groupMailEncodeEmoji_(html);

    var siteUrl = "https://kvutsa7676.vercel.app";
    var finalHtml = groupMailBuildShell_(subject, html, headerColor, lineColor, siteUrl);

    var to = "--kvutsa7676@googlegroups.com";
    var body = plainBody + "\n\nנשלח מאתר הקבוצה: " + siteUrl;
    var options = {
        htmlBody: finalHtml,
        name: "מערכת הודעות - קבוצת אחים ורעים",
        inlineImages: inlineImages,
        attachments: attachmentBlobs
    };

    if (asDraft) {
        var draft = null;
        if (data.draftId) {
            try {
                draft = GmailApp.getDraft(data.draftId).update(to, subject, body, options);
            } catch (e) {
                draft = null; // הטיוטה נמחקה או נשלחה - ניצור חדשה
            }
        }
        if (!draft) draft = GmailApp.createDraft(to, subject, body, options);
        return { success: true, draftId: draft.getId(), email: email };
    }

    MailApp.sendEmail(to, subject, body, options);
    return { success: true, message: "ההודעה נשלחה בהצלחה." };
}

function groupMailUploadMedia(data) {
    groupMailAssertPermitted_();

    if (!data || !data.base64 || !data.name) throw new Error("חסרים נתונים להעלאה.");

    var name = String(data.name).trim();
    var mimeType = String(data.mimeType || "");

    if (!/^(audio|video)\//.test(mimeType)) {
        throw new Error("מותר להעלות כאן קבצי שמע או וידאו בלבד.");
    }

    var result = gatewayCall_({
        action: 'upload',
        path: ['קבוצה מעודכן', 'הודעות לקבוצה'],
        name: name,
        mimeType: mimeType,
        base64: data.base64
    });

    return { success: true, url: result.url };
}

function groupMailAddAlignAttributes_(html) {
    return String(html || "").replace(
        /<(p|div|h1|h2|h3|h4|li|td|th|blockquote)\b([^>]*)>/gi,
        function(full, tag, attrs) {
            if (/\salign=/i.test(attrs)) return full;

            var match = attrs.match(
                /\sstyle="[^"]*?text-align\s*:\s*(center|right|left|justify)/i
            );
            if (!match) return full;

            return "<" + tag + attrs + ' align="' + match[1].toLowerCase() + '">';
        }
    );
}

function groupMailEscape_(value) {
    return String(value || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


function groupMailSanitizeHtml_(html) {
    html = groupMailConvertLegacyTags_(html);

    html = html.replace(/<(script|style|iframe|object|embed|form|input|button)[^>]*>[\s\S]*?<\/\1>/gi, "");
    html = html.replace(/<(script|style|iframe|object|embed|form|input|button)[^>]*\/?>/gi, "");
    html = html.replace(/<!--[\s\S]*?-->/g, "");

    var allowedTags = [
        "p", "div", "span", "br", "hr", "b", "strong", "i", "em", "u", "s",
        "h1", "h2", "h3", "h4", "ul", "ol", "li", "a", "img", "blockquote",
        "table", "tbody", "tr", "td", "th", "sub", "sup"
    ];

    var allowedStyle = /^(text-align|color|background(-color)?|font-(weight|style|size|family)|text-decoration(-line)?|width|max-width|height|margin(-top|-right|-bottom|-left)?|padding(-top|-right|-bottom|-left)?|border[a-z-]*|display|float|vertical-align|line-height|direction)\s*:/i;

    html = html.replace(/<\/?([a-z0-9]+)\b[^>]*>/gi, function(tag, tagName) {
        var lowerName = String(tagName).toLowerCase();
        if (allowedTags.indexOf(lowerName) === -1) return "";
        if (tag.charAt(1) === "/") return "</" + lowerName + ">";

        tag = tag.replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "");

        tag = tag.replace(
            /\s+(?!style\b|href\b|src\b|alt\b|width\b|height\b|target\b|rel\b|dir\b|colspan\b|rowspan\b)[a-z-]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi,
            ""
        );

        tag = tag.replace(/\sstyle=(["'])(.*?)\1/gi, function(full, quote, style) {
            var safe = style
                .replace(/&quot;/g, "'")
                .replace(/"/g, "'")
                .split(";")
                .map(function(rule) { return rule.trim(); })
                .filter(function(rule) {
                    return allowedStyle.test(rule) && !/url\s*\(|expression|javascript/i.test(rule);
                })
                .join(";");
            return safe ? ' style="' + safe + '"' : "";
        });

        tag = tag.replace(/\s(href|src)=(["'])(.*?)\2/gi, function(full, attr, quote, value) {
            var lower = String(value).toLowerCase();
            if (lower.indexOf("javascript:") === 0 || lower.indexOf("data:text") === 0) return "";
            if (attr.toLowerCase() === "href" && !/^https?:\/\//i.test(value) && !/^mailto:/i.test(value)) return "";
            if (attr.toLowerCase() === "src" && !/^cid:/i.test(value) && !/^https:\/\//i.test(value)) return "";
            return " " + attr + '="' + groupMailEscape_(value) + '"';
        });

        return tag;
    });

    return html;
}

function eventGetTrackingSheet_(ss) {
    var tracking = ss.getSheetByName("מעקב העלאת מעמדים");
    if (!tracking) {
        tracking = ss.insertSheet("מעקב העלאת מעמדים");
        tracking.getRange(1, 1, 1, 5).setValues([[
            "שם מעמד", "שנה", "נתיב קובץ", "ID קובץ", "הקובץ הבא"
        ]]);
    }
    return tracking;
}

function eventReadTrackedRows_(tracking, name, year) {
    var lastRow = tracking.getLastRow();
    if (lastRow < 2) return [];
    return tracking.getRange(2, 1, lastRow - 1, 5).getDisplayValues()
        .filter(function(row) {
            var path = String(row[2]).trim();
            return String(row[0]).trim() === name &&
                String(row[1]).trim() === year &&
                path !== "" && path !== "__PENDING__";
        })
        .map(function(row) {
            return { path: String(row[2]).trim(), id: String(row[3]).trim() };
        });
}

function eventFindColumn_(sheet, name) {
    var lastColumn = Math.max(sheet.getLastColumn(), 1);
    var headers = sheet.getRange(1, 1, 1, lastColumn).getDisplayValues()[0];
    for (var c = 0; c < headers.length; c++) {
        if (String(headers[c] || "").trim() === name) return c + 1;
    }
    return 0;
}

function groupMailConvertLegacyTags_(html) {
    var sizeMap = { "1": "10px", "2": "13px", "3": "16px", "4": "18px", "5": "24px", "6": "32px", "7": "48px" };
    html = String(html || "");

    html = html.replace(/<font\b([^>]*)>/gi, function(full, attrs) {
        var css = [];
        var size = attrs.match(/\ssize\s*=\s*["']?(\d)["']?/i);
        if (size && sizeMap[size[1]]) css.push("font-size:" + sizeMap[size[1]]);

        var color = attrs.match(/\scolor\s*=\s*["']?([^"'\s>]+)["']?/i);
        if (color && /^(#[0-9a-f]{3,8}|[a-z]+)$/i.test(color[1])) css.push("color:" + color[1]);

        var face = attrs.match(/\sface\s*=\s*"([^"]*)"/i) || attrs.match(/\sface\s*=\s*'([^']*)'/i);
        if (face) {
            var safeFace = face[1].replace(/[^a-zA-Z0-9\u0590-\u05FF\s,-]/g, "");
            if (safeFace) css.push("font-family:" + safeFace);
        }
        return '<span style="' + css.join(";") + '">';
    });

    html = html.replace(/<\/font>/gi, "</span>");
    html = html.replace(/<strike\b/gi, "<s");
    html = html.replace(/<\/strike>/gi, "</s>");
    return html;
}

function groupMailEncodeEmoji_(html) {
    return String(html || "").replace(
        /[\uD800-\uDBFF][\uDC00-\uDFFF]|[\u2600-\u27BF\u2B00-\u2BFF]/g,
        function(ch) { return "&#" + ch.codePointAt(0) + ";"; }
    );
}

function eventCheckBeforeUpload(name, year, addToExisting) {
    assertSystemManagementAdmin_();
    name = String(name || "").trim();
    year = String(year || "").trim();
    if (!name || !year) throw new Error("יש להזין שם מעמד ושנה.");

    var ss = SpreadsheetApp.openById(SYSTEM_MANAGEMENT_SPREADSHEET_ID);
    var sheet = ss.getSheetByName("מעמדים");
    if (!sheet) throw new Error('הגיליון "מעמדים" לא נמצא.');

    var column = eventFindColumn_(sheet, name);
    var tracked = eventReadTrackedRows_(eventGetTrackingSheet_(ss), name, year);

    if (addToExisting && !column) {
        throw new Error("לא נמצא מעמד קיים בשם: " + name);
    }
    if (!addToExisting && column && !tracked.length) {
        throw new Error("כבר קיים מעמד בשם הזה. אם ברצונך להוסיף לו תמונות, סמן הוספה למעמד קיים.");
    }
    return { uploadedPaths: tracked.map(function(item) { return item.path; }) };
}

function uploadEventFileAndSave(data) {
    assertSystemManagementAdmin_();
    if (!data || !data.base64 || !data.relativePath) {
        throw new Error("חסרים נתונים להעלאת הקובץ.");
    }
    var name = String(data.name || "").trim();
    var year = String(data.year || "").trim();
    if (!name || !year) throw new Error("חסר שם מעמד או שנה.");

    var relPath = String(data.relativePath).replace(/\\/g, "/").replace(/^\/+/, "");

    var ss = SpreadsheetApp.openById(SYSTEM_MANAGEMENT_SPREADSHEET_ID);
    var tracking = eventGetTrackingSheet_(ss);

    // כבר נרשם במעקב: אותו נתיב - לא משכפלים
    var already = eventReadTrackedRows_(tracking, name, year)
        .filter(function(item) { return item.path === relPath; });
    if (already.length) return { success: true, duplicate: true, id: already[0].id };

    var parts = relPath.split("/").filter(function(p) {
        return p !== "" && p !== "." && p !== "..";
    });
    var fileName = parts.pop();
    if (!fileName) throw new Error("שם הקובץ אינו תקין.");

    // העלאה לשער, כולל תיקיות משנה מתוך הנתיב המקורי
    var uploaded = gatewayCall_({
        action: 'upload',
        path: getSystemUploadPathArray_('event', year, name).concat(parts),
        name: fileName,
        mimeType: String(data.mimeType || "application/octet-stream"),
        base64: data.base64,
        skipIfExists: true
    });
    var fileId = uploaded.id;

    var lock = LockService.getScriptLock();
    lock.waitLock(30000);
    try {
        var sheet = ss.getSheetByName("מעמדים");
        if (!sheet) throw new Error('הגיליון "מעמדים" לא נמצא.');

        var column = eventFindColumn_(sheet, name);
        if (!column) {
            column = findFirstEmptyEventColumn(sheet);
            sheet.getRange(1, column).setValue(name);
        }

        var lastRow = sheet.getLastRow();
        var targetRow = 3;
        if (lastRow >= 3) {
            var values = sheet.getRange(3, column, lastRow - 2, 1).getDisplayValues();
            targetRow = lastRow + 1;
            for (var i = 0; i < values.length; i++) {
                if (!String(values[i][0] || "").trim()) { targetRow = i + 3; break; }
            }
        }
        sheet.getRange(targetRow, column).setValue(fileId);
        tracking.appendRow([name, year, relPath, fileId, ""]);
    } finally {
        lock.releaseLock();
    }
    return { success: true, id: fileId };
}

/* =====================================================
   שער העלאה: כל הקבצים נשמרים בדרייב של חשבון היעד
   ===================================================== */

function gatewayCall_(payload) {
  const props = PropertiesService.getScriptProperties();
  const url = props.getProperty('UPLOAD_GATEWAY_URL');
  const secret = props.getProperty('UPLOAD_GATEWAY_SECRET');

  if (!url || !secret) {
    throw new Error('שער ההעלאה לא הוגדר ב-Script Properties.');
  }

  payload.secret = secret;

  const response = getFreeTTSFetchService_().fetch(url, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true,
    followRedirects: true
  });

  let result;
  try {
    result = JSON.parse(response.getContentText());
  } catch (error) {
    throw new Error('תשובה לא תקינה משער ההעלאה.');
  }

  if (!result.success) {
    throw new Error(result.message || 'ההעלאה לשער נכשלה.');
  }

  return result;
}

function getSystemUploadPathArray_(type, year, eventName) {
  if (type === 'newsletter') {
    return ['קבוצה מעודכן', 'פרויקטים', 'עלונים', year];
  }
  if (type === 'management') {
    return ['ניהול הקבוצה', 'לדפי הקבוצה'];
  }
  if (type === 'event') {
    return ['קבוצה מעודכן', year, eventName];
  }
  throw new Error('סוג העלאה לא מוכר.');
}

/* ===== הרשאת גישה למערכת קשר ===== */
// מספר הלחצן של מערכת קשר בעמודה C בגיליון "גישה". עדכן למספר האמיתי שלך.
var KESHER_PERMISSION = 20;

function assertButtonPermission_(buttonNumber) {
  var email = String(Session.getActiveUser().getEmail() || "").trim().toLowerCase();
  if (!email) throw new Error("לא ניתן לזהות את המשתמש המחובר.");

  var sheet = SpreadsheetApp.openById(SYSTEM_MANAGEMENT_SPREADSHEET_ID).getSheetByName("גישה");
  if (!sheet) throw new Error('הגיליון "גישה" לא נמצא.');

  var lastRow = sheet.getLastRow();
  if (lastRow < 2) throw new Error("אין משתמשים מורשים.");

  var users = sheet.getRange(2, 1, lastRow - 1, 4).getDisplayValues();
  for (var i = 0; i < users.length; i++) {
    if (String(users[i][1] || "").trim().toLowerCase() !== email) continue;
    var perms = String(users[i][2] || "").split(",").map(function (v) { return Number(String(v).trim()); });
    if (perms.indexOf(buttonNumber) !== -1) return email;
    break;
  }
  throw new Error("אין לך הרשאה למערכת קשר. (" + email + ")");
}

/* =====================================================
   הגדרות דוח סקר שאלות - נשמר ב-Script Properties
   ===================================================== */

var SURVEY_CONFIG_KEY = "SURVEY_CONFIG_KEY";

function surveyGetConfig() {
    var raw = PropertiesService
        .getScriptProperties()
        .getProperty(SURVEY_CONFIG_KEY);

    if (!raw) {
        return { globalAnswers: {}, questions: {} };
    }

    try {
        var cfg = JSON.parse(raw);
        cfg.globalAnswers = cfg.globalAnswers || {};
        cfg.questions = cfg.questions || {};
        return cfg;
    } catch (error) {
        return { globalAnswers: {}, questions: {} };
    }
}

function surveySaveConfig(cfg) {
    assertButtonPermission_(18);

    if (!cfg || typeof cfg !== "object") {
        throw new Error("נתוני ההגדרות אינם תקינים.");
    }

    var clean = {
        globalAnswers: cfg.globalAnswers || {},
        questions: cfg.questions || {}
    };

    PropertiesService
        .getScriptProperties()
        .setProperty(SURVEY_CONFIG_KEY, JSON.stringify(clean));

    return { success: true };
}

/* ===== ניהול דואר הגבאים - לחצן 22 ===== */
var MAIL_PERMISSION = 22;
var MAIL_ACTIONS_ = ['init','list','thread','action','send','draftSave','draftGet','draftDelete',
  'attachment','labelCreate','emptyTrash','contactsList','contactSave','contactDelete'];

function mailApi(action, data) {
  try { assertButtonPermission_(MAIL_PERMISSION); }
  catch (e) { throw new Error(String(e && e.message ? e.message : e).replace('למערכת קשר', 'לניהול דואר הגבאים')); }
  action = String(action || '');
  if (MAIL_ACTIONS_.indexOf(action) === -1) throw new Error('פעולה לא חוקית.');
  var p = {};
  Object.keys(data || {}).forEach(function (k) { p[k] = data[k]; });
  p.action = 'mail_' + action;
  return gatewayCall_(p);
}

function questionnaireIniValue_(text, key) {
    var lines = String(text || "").replace(/^\uFEFF/, "").split(/\r?\n/);

    for (var i = 0; i < lines.length; i++) {
        var line = lines[i].trim();

        if (!line || line.charAt(0) === ";" || line.charAt(0) === "#") continue;

        var eq = line.indexOf("=");
        if (eq < 1) continue;

        if (line.substring(0, eq).trim().toLowerCase() === String(key).toLowerCase()) {
            return line.substring(eq + 1).trim();
        }
    }

    return null;
}


function questionnairePhoneKey_(value) {
    var d = String(value || "").replace(/\D/g, "");

    if (d.indexOf("972") === 0) d = "0" + d.substring(3);
    if (d.length === 9 && d.charAt(0) !== "0") d = "0" + d;

    return d;
}


function questionnaireLookupBilling_(text, phoneKey) {
    var lines = String(text || "").replace(/^\uFEFF/, "").split(/\r?\n/);

    for (var i = 0; i < lines.length; i++) {
        var line = lines[i].trim();

        if (!line || line.charAt(0) === ";" || line.charAt(0) === "#") continue;

        var eq = line.indexOf("=");
        if (eq < 1) continue;

        if (questionnairePhoneKey_(line.substring(0, eq)) === phoneKey) {
            return line.substring(eq + 1).trim();
        }
    }

    return "";
}


function questionnaireReadBilling_(rawFolder) {
    var folder = String(rawFolder || "")
        .trim()
        .replace(/^ivr2:/i, "")
        .replace(/^\/+|\/+$/g, "");

    if (!folder) return { mode: "none", folder: "" };

    var ext = questionnaireGetYemotText_("ivr2:/" + folder + "/ext.ini");
    var value = questionnaireIniValue_(ext, "billing_sum");
    var defaultSum = questionnaireIniValue_(ext, "billing_sum_default") || "";

    if (!value) return { mode: "none", folder: folder };

    if (value.toLowerCase() === "from_file") {
        return { mode: "from_file", folder: folder, defaultSum: defaultSum };
    }

    return { mode: "fixed", folder: folder, total: value };
}


function questionnaireGetBillingInfo(folder, iniFolder) {
    assertSystemManagementAdmin_();

    var info = questionnaireReadBilling_(iniFolder || folder);

    return {
        mode: info.mode,
        total: info.total || "",
        defaultSum: info.defaultSum || ""
    };
}


function questionnaireGetPaymentUrl(data) {
    var config = questionnaireReadConfig_();

    if (!config.active || !config.paymentEnabled) {
        throw new Error("התשלום אינו זמין כרגע.");
    }

    var rawButtons = Array.isArray(config.paymentButtons) ? config.paymentButtons : [];
    var index = Number(data && data.index) || 0;
    var button = Object.assign({}, rawButtons[index] || rawButtons[0] || {});

    var billing = questionnaireReadBilling_(
        config.paymentIniFolder || config.folder
    );

    var total = button.total || "";

    if (billing.mode === "fixed") {
        total = billing.total;
    } else if (billing.mode === "from_file") {
        var phoneKey = questionnairePhoneKey_(data && data.phone);

        if (phoneKey.length < 7) {
            throw new Error("יש להזין מספר טלפון תקין לפני התשלום.");
        }

        var table = questionnaireGetYemotText_(
            "ivr2:/" + billing.folder + "/BillingSum.ini"
        );

        total = questionnaireLookupBilling_(table, phoneKey) ||
            billing.defaultSum ||
            "";

        if (!total) {
            throw new Error(
                "לא נמצא סכום למספר זה ולא הוגדר billing_sum_default."
            );
        }
    }

    if (total && !/^\d+(\.\d{1,2})?$/.test(total)) {
        throw new Error("הסכום שהוגדר בימות אינו תקין: " + total);
    }

    button.total = total;

    return {
        url: questionnaireBuildPaymentUrl_(config.paymentUrl, button),
        total: total
    };
}

function questionnaireOptionValue_(option) {
    return typeof option === "string" ? option : String(option.value);
}


function questionnaireParseIni_(text) {
    var result = { titles: {}, hidden: {}, options: {} };

    String(text || "").replace(/^\uFEFF/, "").split(/\r?\n/).forEach(function(line) {
        line = line.trim();

        if (!line || line.charAt(0) === ";" || line.charAt(0) === "#") return;

        var eq = line.indexOf("=");
        if (eq < 1) return;

        var key = line.substring(0, eq).trim();
        var value = line.substring(eq + 1).trim();
        var plus = key.indexOf("+");

        if (plus > 0) {
            var base = key.substring(0, plus).toLowerCase();

            if (!result.options[base]) result.options[base] = [];

            result.options[base].push({
                value: key.substring(plus + 1).trim(),
                label: value
            });

            return;
        }

        var lower = key.toLowerCase();

        if (value === "_hidden") {
            result.hidden[lower] = true;
        } else {
            result.titles[lower] = value;
        }
    });

    return result;
}

function questionnaireNormalizeYmgr_(text) {
    return String(text || "")
        .replace(/^\uFEFF/, "")
        .replace(/([^\r\n])(Status#[^%#\r\n]*%Folder#)/g, "$1\r\n$2");
}


function questionnaireReadFormats_(text) {
    var groups = {};
    var order = [];

    questionnaireNormalizeYmgr_(text).split(/\r?\n/).forEach(function(line) {
        if (!line.trim()) return;

        var titles = [];
        var values = {};

        line.split("%").forEach(function(part) {
            var i = part.indexOf("#");
            if (i < 1) return;

            var title = part.substring(0, i).trim();

            if (!title || Object.prototype.hasOwnProperty.call(values, title)) return;

            titles.push(title);
            values[title] = part.substring(i + 1);
        });

        if (!titles.length) return;

        var key = titles.join("%");

        if (!Object.prototype.hasOwnProperty.call(groups, key)) {
            groups[key] = { titles: titles, count: 0, values: values };
            order.push(key);
        }

        groups[key].count++;
        groups[key].values = values;
    });

    return order
        .map(function(key) { return groups[key]; })
        .sort(function(a, b) { return b.count - a.count; })
        .map(function(g) {
            return {
                count: g.count,
                headers: g.titles.map(function(t) {
                    return { title: t, sample: g.values[t] };
                })
            };
        });
}

function createEventZipForSavedEvent(name, year) {
    assertSystemManagementAdmin_();
    name = String(name || "").trim();
    year = String(year || "").trim();

    var ss = SpreadsheetApp.openById(SYSTEM_MANAGEMENT_SPREADSHEET_ID);
    var sheet = ss.getSheetByName("מעמדים");
    var column = sheet ? eventFindColumn_(sheet, name) : 0;
    if (!column || sheet.getLastRow() < 3) return { success: false };

    var ids = sheet.getRange(3, column, sheet.getLastRow() - 2, 1).getDisplayValues()
        .map(function (row) { return String(row[0]).trim(); })
        .filter(String);

    var names = {};
    eventReadTrackedRows_(eventGetTrackingSheet_(ss), name, year)
        .forEach(function (item) { names[item.id] = item.path; });

    var result = createEventZip(ids, name, year, names);
    if (result.success) sheet.getRange(2, column).setValue(result.id);
    return result;
}
