"use strict";
const db = require("../coSqlite3");
const fs = require("fs");
const path = require("path");

exports.Init = function* (req, res) {
	try {
		let sql = fs.readFileSync(path.join(__dirname, "../lib_db.sql"), "utf8");
		let statements = sql.split(";").map(function (s) { return s.trim(); }).filter(function (s) { return s.length > 0; });
		for (let i = 0; i < statements.length; i++) {
			yield db.execSQL(statements[i]);
		}
		return "<html><body><div id='result' style='display:none'>0</div>成功</body></html>";
	} catch (e) {
		return "<html><body><div id='result' style='display:none'>1</div>" + e.toString() + "</body></html>";
	}
};
