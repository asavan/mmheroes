// Хранилище экрана: массив из 25 строк, каждая содержит массив цельных текстовых спанов
let Screen = [];
let PositionR = 0, PositionC = 0;
let current_color = 0x07;

function __CrtInit() {
    ClrScr();
}

function ClrScr() {
    PositionC = 0;
    PositionR = 0;
    Screen = [];
    for (let i = 0; i < 25; ++i) {
        Screen.push([]); // Пустая строка без спанов
    }
}

function TextColor(col) {
    current_color = (current_color & 0xF0) | col;
}

function GotoXY(x, y) {
    PositionR = y - 1;
    PositionC = x - 1;
}

function _crlf() {
    ++PositionR;
    PositionC = 0;
}

function writeln(str) {
    if (str !== undefined) {
        write(str);
    }
    _crlf();
}

/**
 * Записывает фразы ЦЕЛИКОМ без нарезки по символам.
 */
function write(str) {
    if (str === undefined || str === null || str === "") {
        return;
    }
    str = "" + str;

    if (PositionR >= 25) {
        return;
    }

    const startCol = PositionC;
    const endCol = PositionC + str.length;
    const line = Screen[PositionR];

    // Удаляем или обрезаем существующие спаны, которые перекрываются с новой фразой
    const updatedLine = [];
    for (const span of line) {
        const spanStart = span.col;
        const spanEnd = span.col + span.text.length;

        // Нет пересечения
        if (spanEnd <= startCol || spanStart >= endCol) {
            updatedLine.push(span);
        } else {
            // Сохраняем левый кусочек старого спана, если он не перекрыт
            if (spanStart < startCol) {
                updatedLine.push({
                    col: spanStart,
                    text: span.text.substring(0, startCol - spanStart),
                    color: span.color
                });
            }
            // Сохраняем правый кусочек старого спана, если он не перекрыт
            if (spanEnd > endCol) {
                updatedLine.push({
                    col: endCol,
                    text: span.text.substring(endCol - spanStart),
                    color: span.color
                });
            }
        }
    }

    // Вставляем новую цельную фразу
    updatedLine.push({
        col: startCol,
        text: str,
        color: current_color
    });

    // Сортируем спаны по колонке начала
    updatedLine.sort((a, b) => a.col - b.col);
    Screen[PositionR] = updatedLine;

    // Сдвигаем курсор на длину всей фразы
    PositionC += str.length;
}

/**
 * Преобразует цельные фразы из массива Screen в адаптивные HTML-блоки
 */
function _update_screen() {
    let headerHtml = "";
    let bodyHtml = "";
    let controlsHtml = "";

    for (let r = 0; r < 25; ++r) {
        const lineSpans = Screen[r];
        let lineHtml = "";
        let isSelectedOption = false;

        if (lineSpans.length === 0) {
            lineHtml = "<div class=\"game-line\">&nbsp;</div>";
        } else {
            let renderedLine = "";
            let lastCol = 0;

            for (const span of lineSpans) {
                // Если между спанами есть пробелы, воспроизводим их
                if (span.col > lastCol) {
                    renderedLine += " ".repeat(span.col - lastCol);
                }

                const fg = span.color & 0xF;
                const bg = span.color >> 4;

                // Проверяем инвертированный цвет выделения пункта меню (0x70)
                if (bg === 7 && fg === 0) {
                    isSelectedOption = true;
                }

                renderedLine += `<span class="fg${fg} bg${bg}">${_escapeHtml(span.text)}</span>`;
                lastCol = span.col + span.text.length;
            }

            // Формируем финальную строку
            if (r >= 18 && isSelectedOption) {
                lineHtml = `<div class="dialog-option dialog-selected">${renderedLine}</div>`;
            } else if (r >= 18 && renderedLine.trim().length > 0) {
                lineHtml = `<div class="dialog-option">${renderedLine}</div>`;
            } else {
                lineHtml = `<div class="game-line">${renderedLine}</div>`;
            }
        }

        // Распределяем по 3 мобильным секциям
        if (r < 4) {
            headerHtml += lineHtml;
        } else if (r < 18) {
            bodyHtml += lineHtml;
        } else {
            controlsHtml += lineHtml;
        }
    }

    // Сборка итогового мобильного интерфейса
    let content = "";
    if (headerHtml.replace(/&nbsp;|<div[^>]*><\/div>/g, "").trim().length > 0) {
        content += `<div class="game-header">${headerHtml}</div>`;
    }
    content += `<div class="game-body">${bodyHtml}</div>`;
    if (controlsHtml.replace(/&nbsp;|<div[^>]*><\/div>/g, "").trim().length > 0) {
        content += `<div class="game-controls">${controlsHtml}</div>`;
    }

    document.getElementById("content").innerHTML = content;
}

function _escapeHtml(text) {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


function render_micro_matrix_timesheet() {
    let html = "<div class=\"timesheet-wrapper\">";
    html += "<table class=\"timesheet-matrix\">";

    // Заголовок таблицы: Дни недели
    html += "<thead><tr>";
    html += "<th class=\"col-subj\">Предмет / Препод</th>";
    for (let day = 0; day <= 5; ++day) {
        const isToday = (day === day_of_week);
        const dayClass = isToday ? "col-day today-hdr" : "col-day";
        html += `<th class="${dayClass}">${days[day]}</th>`;
    }
    html += "<th class=\"col-status\">Статус</th>";
    html += "</tr></thead>";

    // Тело таблицы: Предметы
    html += "<tbody>";
    for (let subj = Algebra; subj <= Fizra; ++subj) {
        const s = subjects[subj];
        const h = hero.subject[subj];

        html += "<tr>";

        // Колонка 1: Предмет + Фамилия
        html += `<td class="col-subj">
            <div class="subj-title fg11">${_escapeHtml(s.title)}</div>
            <div class="prof-name fg10">${_escapeHtml(s.professor.name)}</div>
        </td>`;

        // Колонки 2-7: Часы приема Пн-Сб
        for (let day = 0; day <= 5; ++day) {
            const isToday = (day === day_of_week);
            const timeSlot = get_professor_schedule_time(subj, day); // Обозначение времени приема
            const cellClass = isToday ? "col-day today-cell" : "col-day";
            html += `<td class="${cellClass}">${timeSlot || "-"}</td>`;
        }

        // Колонка 8: Компактный статус
        let statusHtml = "";
        if (h.passed) {
            statusHtml = `<span class="st-badge st-passed">✓ ${h.pass_day + 22}.05</span>`;
        } else if (s.tasks <= h.tasks_done) {
            statusHtml = "<span class=\"st-badge st-ready\">! Зачетка</span>";
        } else {
            const left = s.tasks - h.tasks_done;
            statusHtml = `<span class="st-badge st-pending">Осталось ${left}</span>`;
        }

        html += `<td class="col-status">${statusHtml}</td>`;
        html += "</tr>";
    }
    html += "</tbody>";
    html += "</table>";

    // Итоговая строка
    html += `<div class="timesheet-footer fg15">${get_exams_left_text()}</div>`;
    html += "</div>";

    document.getElementById("content").innerHTML = html;
}
