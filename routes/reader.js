"use strict";
const db = require("../coSqlite3");

function DateStr(date) {
	let month = String(date.getMonth() + 1).padStart(2, "0");
	let day = String(date.getDate()).padStart(2, "0");
	return date.getFullYear() + "-" + month + "-" + day;
}

exports.AddReader = function* (req, res) {
	let body = req.body;
	let rID = (body.rID || "").trim();
	let rName = (body.rName || "").trim();
	let rSex = (body.rSex || "").trim();
	let rDept = (body.rDept || "").trim();
	let rGrade = body.rGrade ? parseInt(body.rGrade) : NaN;

	if (!rID || !rName || !rSex) {
		return "<html><body><div id='result' style='display:none'>2</div>提交的参数有误</body></html>";
	}
	if (rSex !== "男" && rSex !== "女") {
		return "<html><body><div id='result' style='display:none'>2</div>提交的参数有误</body></html>";
	}
	if (rDept && rDept.length > 10) {
		return "<html><body><div id='result' style='display:none'>2</div>提交的参数有误</body></html>";
	}
	if (body.rGrade && (isNaN(rGrade) || rGrade <= 0)) {
		return "<html><body><div id='result' style='display:none'>2</div>提交的参数有误</body></html>";
	}

	let rows = yield db.execSQL("select rID from readers where rID=?", [rID]);
	if (rows.length > 0) {
		return "<html><body><div id='result' style='display:none'>1</div>该证号已经存在</body></html>";
	}

	yield db.execSQL("insert into readers(rID,rName,rSex,rDept,rGrade) values(?,?,?,?,?)",
		[rID, rName, rSex, rDept || null, isNaN(rGrade) ? null : rGrade]);
	return "<html><body><div id='result' style='display:none'>0</div>成功</body></html>";
};

exports.DeleteReader = function* (req, res) {
	let body = req.body;
	let rID = (body.rID || "").trim();

	if (!rID) {
		return "<html><body><div id='result' style='display:none'>1</div>该证号不存在</body></html>";
	}

	let rows = yield db.execSQL("select rID from readers where rID=?", [rID]);
	if (rows.length === 0) {
		return "<html><body><div id='result' style='display:none'>1</div>该证号不存在</body></html>";
	}

	// check unreturned books
	let borrows = yield db.execSQL("select bID from borrow where rID=? and returnDate is null", [rID]);
	if (borrows.length > 0) {
		return "<html><body><div id='result' style='display:none'>2</div>该读者尚有书籍未归还</body></html>";
	}

	// delete borrow history first (foreign key constraint)
	yield db.execSQL("delete from borrow where rID=?", [rID]);
	yield db.execSQL("delete from readers where rID=?", [rID]);
	return "<html><body><div id='result' style='display:none'>0</div>成功</body></html>";
};

exports.ModifyReader = function* (req, res) {
	let body = req.body;
	let rID = (body.rID || "").trim();
	let rName = (body.rName || "").trim();
	let rSex = (body.rSex || "").trim();
	let rDept = (body.rDept || "").trim();
	let rGrade = body.rGrade ? parseInt(body.rGrade) : NaN;

	if (!rID) {
		return "<html><body><div id='result' style='display:none'>2</div>提交的参数有误</body></html>";
	}

	let rows = yield db.execSQL("select rID from readers where rID=?", [rID]);
	if (rows.length === 0) {
		return "<html><body><div id='result' style='display:none'>1</div>该证号不存在</body></html>";
	}

	if (rSex && rSex !== "男" && rSex !== "女") {
		return "<html><body><div id='result' style='display:none'>2</div>提交的参数有误</body></html>";
	}
	if (body.rGrade && (isNaN(rGrade) || rGrade <= 0)) {
		return "<html><body><div id='result' style='display:none'>2</div>提交的参数有误</body></html>";
	}

	let set = "";
	let args = [];
	if (rName) { set += ",rName=?"; args.push(rName); }
	if (rSex) { set += ",rSex=?"; args.push(rSex); }
	if (rDept) { set += ",rDept=?"; args.push(rDept); }
	if (body.rGrade) { set += ",rGrade=?"; args.push(rGrade); }

	if (set) {
		args.push(rID);
		yield db.execSQL("update readers set " + set.substr(1) + " where rID=?", args);
	}
	return "<html><body><div id='result' style='display:none'>0</div>成功</body></html>";
};

exports.QueryReader = function* (req, res) {
	let body = req.body;
	let rID = (body.rID || "").trim();
	let rName = (body.rName || "").trim();
	let rSex = (body.rSex || "").trim();
	let rDept = (body.rDept || "").trim();
	let rGrade0 = body.rGrade0 ? parseInt(body.rGrade0) : NaN;
	let rGrade1 = body.rGrade1 ? parseInt(body.rGrade1) : NaN;

	let sql = "select rID,rName,rSex,rDept,rGrade from readers";
	let cnd = "";
	let args = [];

	if (rID) { cnd += " and rID like ?"; args.push("%" + rID + "%"); }
	if (rName) { cnd += " and rName like ?"; args.push("%" + rName + "%"); }
	if (rSex) { cnd += " and rSex=?"; args.push(rSex); }
	if (rDept) { cnd += " and rDept like ?"; args.push("%" + rDept + "%"); }
	if (!isNaN(rGrade0)) { cnd += " and rGrade>=?"; args.push(rGrade0); }
	if (!isNaN(rGrade1)) { cnd += " and rGrade<=?"; args.push(rGrade1); }

	if (cnd) {
		sql += " where " + cnd.substr(5);
	}

	let rows = yield db.execSQL(sql, args);
	let htm = "<html><head><META HTTP-EQUIV=\"Content-Type\" Content=\"text-html;charset=utf-8\"></head><body>";
	htm += "<table border=1 id='result'>";
	for (let row of rows) {
		htm += "<tr><td>" + (row.rID || "") + "</td><td>" + (row.rName || "") + "</td><td>" + (row.rSex || "") + "</td><td>" + (row.rDept || "") + "</td><td>" + (row.rGrade || "") + "</td></tr>";
	}
	htm += "</table></body></html>";
	return htm;
};

exports.QueryUnreturned = function* (req, res) {
	let body = req.body;
	let rID = (body.rID || "").trim();

	if (!rID) {
		return "<html><body><div id='result' style='display:none'>1</div>该证号不存在</body></html>";
	}

	let rows = yield db.execSQL("select rID from readers where rID=?", [rID]);
	if (rows.length === 0) {
		return "<html><body><div id='result' style='display:none'>1</div>该证号不存在</body></html>";
	}

	let borrows = yield db.execSQL("select borrow.bID,bName,borrowDate from borrow,books where borrow.bID=books.bID and rID=? and returnDate is null", [rID]);

	let htm = "<html><head><META HTTP-EQUIV=\"Content-Type\" Content=\"text-html;charset=utf-8\"></head><body>";
	htm += "<table border=1 id='result'>";
	for (let row of borrows) {
		let borrowDate = row.borrowDate;
		let dueDate = "";
		let isOverdue = "否";
		if (borrowDate) {
			let d = new Date(borrowDate);
			d.setDate(d.getDate() + 60);
			dueDate = DateStr(d);
			if (new Date() > d) {
				isOverdue = "是";
			}
		}
		htm += "<tr><td>" + (row.bID || "") + "</td><td>" + (row.bName || "") + "</td><td>" + (borrowDate || "") + "</td><td>" + dueDate + "</td><td>" + isOverdue + "</td></tr>";
	}
	htm += "</table></body></html>";
	return htm;
};

exports.OverdueReaders = function* (req, res) {
	// Find all readers who have at least one overdue book (borrowed more than 60 days ago, not returned)
	let rows = yield db.execSQL("select distinct readers.rID,rName,rSex,rDept,rGrade from readers,borrow where readers.rID=borrow.rID and borrow.returnDate is null and julianday('now')-julianday(borrow.borrowDate)>60");

	let htm = "<html><head><META HTTP-EQUIV=\"Content-Type\" Content=\"text-html;charset=utf-8\"></head><body>";
	htm += "<table border=1 id='result'>";
	for (let row of rows) {
		htm += "<tr><td>" + (row.rID || "") + "</td><td>" + (row.rName || "") + "</td><td>" + (row.rSex || "") + "</td><td>" + (row.rDept || "") + "</td><td>" + (row.rGrade || "") + "</td></tr>";
	}
	htm += "</table></body></html>";
	return htm;
};
