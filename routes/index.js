"use strict";
const app = require("../WebApp");
const init = require("./init");
const book = require("./book");
const reader = require("./reader");
const borrow = require("./borrow");

app.route("/x/init", "post", init.Init);

app.route("/func1", "post", book.AddBook);
app.route("/func2", "post", book.UpdateCount);
app.route("/func3", "post", book.DeleteBooks);
app.route("/func4", "post", book.ModifyBook);
app.route("/func5", "post", book.QueryBooks);

app.route("/func6", "post", reader.AddReader);
app.route("/func7", "post", reader.DeleteReader);
app.route("/func8", "post", reader.ModifyReader);
app.route("/func9", "post", reader.QueryReader);
app.route("/func10", "post", reader.QueryUnreturned);

app.route("/func11", "post", borrow.BorrowBook);
app.route("/func12", "post", borrow.ReturnBook);
app.route("/func13", "post", reader.OverdueReaders);
