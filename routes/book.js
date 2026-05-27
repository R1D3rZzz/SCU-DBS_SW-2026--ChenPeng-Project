"use strict";
const db = require("../coSqlite3");

exports.AddBook = function* (req, res) {
	let body = req.body;
	let bID = (body.bID || "").trim();
	let bName = (body.bName || "").trim();
	let bPub = (body.bPub || "").trim();
	let bDate = (body.bDate || "").trim();
	let bAuthor = (body.bAuthor || "").trim();
	let bMem = (body.bMem || "").trim();
	let bCnt = parseInt(body.bCnt);

	if (!bID || !bName || isNaN(bCnt) || bCnt <= 0) {
		return "<html><body><div id='result' style='display:none'>2</div>提交的参数有误</body></html>";
	}
	if (bID.length > 30 || bName.length > 30) {
		return "<html><body><div id='result' style='display:none'>2</div>提交的参数有误</body></html>";
	}

	let rows = yield db.execSQL("select bID from books where bID=?", [bID]);
	if (rows.length > 0) {
		return "<html><body><div id='result' style='display:none'>1</div>该书已经存在</body></html>";
	}

	yield db.execSQL("insert into books(bID,bName,bPub,bDate,bAuthor,bMem,total,stock) values(?,?,?,?,?,?,?,?)",
		[bID, bName, bPub || null, bDate || null, bAuthor || null, bMem || null, bCnt, bCnt]);
	return "<html><body><div id='result' style='display:none'>0</div>成功</body></html>";
};

exports.UpdateCount = function* (req, res) {
	let body = req.body;
	let bID = (body.bID || "").trim();
	let bCnt = parseInt(body.bCnt);

	if (!bID || isNaN(bCnt) || bCnt <= 0) {
		return "<html><body><div id='result' style='display:none'>2</div>提交的参数有误</body></html>";
	}

	let rows = yield db.execSQL("select bID from books where bID=?", [bID]);
	if (rows.length === 0) {
		return "<html><body><div id='result' style='display:none'>1</div>该书不存在</body></html>";
	}

	yield db.execSQL("update books set total=total+" + bCnt + ",stock=stock+" + bCnt + " where bID=?", [bID]);
	return "<html><body><div id='result' style='display:none'>0</div>成功</body></html>";
};

exports.DeleteBooks = function* (req, res) {
	let body = req.body;
	let bID = (body.bID || "").trim();
	let bCnt = parseInt(body.bCnt);

	if (!bID || isNaN(bCnt) || bCnt <= 0) {
		return "<html><body><div id='result' style='display:none'>3</div>提交的参数有误</body></html>";
	}

	let rows = yield db.execSQL("select total,stock from books where bID=?", [bID]);
	if (rows.length === 0) {
		return "<html><body><div id='result' style='display:none'>1</div>该书不存在</body></html>";
	}

	let stock = rows[0].stock;
	let total = rows[0].total;
	if (bCnt > stock) {
		return "<html><body><div id='result' style='display:none'>2</div>减少的数量大于该书目前在库数量</body></html>";
	}

	let newStock = stock - bCnt;
	let newTotal = total - bCnt;

	if (newTotal <= 0) {
		// delete borrow history first (foreign key constraint), then delete book
		yield db.execSQL("delete from borrow where bID=?", [bID]);
		yield db.execSQL("delete from books where bID=?", [bID]);
	} else {
		yield db.execSQL("update books set total=?,stock=? where bID=?", [newTotal, newStock, bID]);
	}
	return "<html><body><div id='result' style='display:none'>0</div>成功</body></html>";
};

exports.ModifyBook = function* (req, res) {
	let body = req.body;
	let bID = (body.bID || "").trim();
	let bName = (body.bName || "").trim();
	let bPub = (body.bPub || "").trim();
	let bDate = (body.bDate || "").trim();
	let bAuthor = (body.bAuthor || "").trim();
	let bMem = (body.bMem || "").trim();

	if (!bID) {
		return "<html><body><div id='result' style='display:none'>2</div>提交的参数有误</body></html>";
	}
	if (!bName) {
		return "<html><body><div id='result' style='display:none'>2</div>提交的参数有误</body></html>";
	}

	let rows = yield db.execSQL("select bID from books where bID=?", [bID]);
	if (rows.length === 0) {
		return "<html><body><div id='result' style='display:none'>1</div>该书不存在</body></html>";
	}

	let set = "";
	let args = [];
	if (bName) { set += ",bName=?"; args.push(bName); }
	if (bPub) { set += ",bPub=?"; args.push(bPub); }
	if (bDate) { set += ",bDate=?"; args.push(bDate); }
	if (bAuthor) { set += ",bAuthor=?"; args.push(bAuthor); }
	if (bMem) { set += ",bMem=?"; args.push(bMem); }

	if (set) {
		args.push(bID);
		yield db.execSQL("update books set " + set.substr(1) + " where bID=?", args);
	}
	return "<html><body><div id='result' style='display:none'>0</div>成功</body></html>";
};

exports.QueryBooks = function* (req, res) {
	let body = req.body;
	let bID = (body.bID || "").trim();
	let bName = (body.bName || "").trim();
	let bPub = (body.bPub || "").trim();
	let bDate0 = (body.bDate0 || "").trim();
	let bDate1 = (body.bDate1 || "").trim();
	let bAuthor = (body.bAuthor || "").trim();
	let bMem = (body.bMem || "").trim();

	let sql = "select bID,bName,total,stock,bPub,bDate,bAuthor,bMem from books";
	let cnd = "";
	let args = [];

	if (bID) { cnd += " and bID like ?"; args.push("%" + bID + "%"); }
	if (bName) { cnd += " and bName like ?"; args.push("%" + bName + "%"); }
	if (bPub) { cnd += " and bPub like ?"; args.push("%" + bPub + "%"); }
	if (bAuthor) { cnd += " and bAuthor like ?"; args.push("%" + bAuthor + "%"); }
	if (bMem) { cnd += " and bMem like ?"; args.push("%" + bMem + "%"); }
	if (bDate0) { cnd += " and bDate>=?"; args.push(bDate0); }
	if (bDate1) { cnd += " and bDate<=?"; args.push(bDate1); }

	if (cnd) {
		sql += " where " + cnd.substr(5);
	}

	let rows = yield db.execSQL(sql, args);
	let htm = "<html><head><META HTTP-EQUIV=\"Content-Type\" Content=\"text-html;charset=utf-8\"></head><body>";
	htm += "<table border=1 id='result'>";
	for (let row of rows) {
		htm += "<tr><td>" + (row.bID || "") + "</td><td>" + (row.bName || "") + "</td><td>" + (row.total || 0) + "</td><td>" + (row.stock || 0) + "</td><td>" + (row.bPub || "") + "</td><td>" + (row.bDate || "") + "</td><td>" + (row.bAuthor || "") + "</td><td>" + (row.bMem || "") + "</td></tr>";
	}
	htm += "</table></body></html>";
	return htm;
};
