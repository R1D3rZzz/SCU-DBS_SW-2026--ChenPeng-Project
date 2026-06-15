"use strict";
const db = require("../coSqlite3");

function DateStr(date) {
	let month = String(date.getMonth() + 1).padStart(2, "0");
	let day = String(date.getDate()).padStart(2, "0");
	return date.getFullYear() + "-" + month + "-" + day;
}

exports.BorrowBook = function* (req, res) {
	let body = req.body;
	let rID = (body.rID || "").trim();
	let bID = (body.bID || "").trim();

	if (!rID) {
		return "<html><body><div id='result' style='display:none'>1</div>该证号不存在</body></html>";
	}
	if (!bID) {
		return "<html><body><div id='result' style='display:none'>2</div>该书号不存在</body></html>";
	}

	// check reader exists
	let rows = yield db.execSQL("select rID from readers where rID=?", [rID]);
	if (rows.length === 0) {
		return "<html><body><div id='result' style='display:none'>1</div>该证号不存在</body></html>";
	}

	// check book exists
	let bookRows = yield db.execSQL("select stock from books where bID=?", [bID]);
	if (bookRows.length === 0) {
		return "<html><body><div id='result' style='display:none'>2</div>该书号不存在</body></html>";
	}

	// check overdue books
	let overdue = yield db.execSQL("select bID from borrow where rID=? and returnDate is null and julianday('now')-julianday(borrowDate)>60", [rID]);
	if (overdue.length > 0) {
		return "<html><body><div id='result' style='display:none'>3</div>该读者有超期书未还</body></html>";
	}

	// check already borrowed
	let already = yield db.execSQL("select bID from borrow where rID=? and bID=? and returnDate is null", [rID, bID]);
	if (already.length > 0) {
		return "<html><body><div id='result' style='display:none'>4</div>该读者已经借阅该书，且未归还</body></html>";
	}

	// check stock
	if (bookRows[0].stock <= 0) {
		return "<html><body><div id='result' style='display:none'>5</div>该书已经全部借出</body></html>";
	}

	// do borrow
	let today = new Date();
	let dateStr = DateStr(today);
	yield db.execSQL([
		{ sql: "insert into borrow(rID,bID,borrowDate,returnDate) values(?,?,?,null)", args: [rID, bID, dateStr] },
		{ sql: "update books set stock=stock-1 where bID=?", args: [bID] }
	], true);
	return "<html><body><div id='result' style='display:none'>0</div>成功</body></html>";
};

exports.ReturnBook = function* (req, res) {
	let body = req.body;
	let rID = (body.rID || "").trim();
	let bID = (body.bID || "").trim();

	if (!rID) {
		return "<html><body><div id='result' style='display:none'>1</div>该证号不存在</body></html>";
	}
	if (!bID) {
		return "<html><body><div id='result' style='display:none'>2</div>该书号不存在</body></html>";
	}

	// check reader exists
	let rows = yield db.execSQL("select rID from readers where rID=?", [rID]);
	if (rows.length === 0) {
		return "<html><body><div id='result' style='display:none'>1</div>该证号不存在</body></html>";
	}

	// check book exists
	let bookRows = yield db.execSQL("select bID from books where bID=?", [bID]);
	if (bookRows.length === 0) {
		return "<html><body><div id='result' style='display:none'>2</div>该书号不存在</body></html>";
	}

	// check if borrowed
	let borrows = yield db.execSQL("select borrowDate from borrow where rID=? and bID=? and returnDate is null", [rID, bID]);
	if (borrows.length === 0) {
		return "<html><body><div id='result' style='display:none'>3</div>该读者并未借阅该书</body></html>";
	}

	// do return - calculate overdue days
	let borrowDate = borrows[0].borrowDate;
	let today = new Date();
	let dateStr = DateStr(today);
	yield db.execSQL([
		{ sql: "update borrow set returnDate=? where rID=? and bID=? and returnDate is null", args: [dateStr, rID, bID] },
		{ sql: "update books set stock=stock+1 where bID=?", args: [bID] }
	], true);

	// check overdue
	let borrowD = new Date(borrowDate);
	let dueD = new Date(borrowD);
	dueD.setDate(dueD.getDate() + 60);
	if (today > dueD) {
		let overdueDays = Math.ceil((today - dueD) / (1000 * 60 * 60 * 24));
		return "<html><body><div id='result' style='display:none'>0</div>成功<br>超期天数：" + overdueDays + "天</body></html>";
	}

	return "<html><body><div id='result' style='display:none'>0</div>成功</body></html>";
};
