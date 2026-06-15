drop table if exists borrow;
drop table if exists books;
drop table if exists readers;

create table books
(
	bID varchar(30) primary key,
	bName varchar(30) not null,
	total int not null default 0,
	stock int not null default 0,
	bPub varchar(30),
	bDate varchar(10),
	bAuthor varchar(20),
	bMem varchar(30)
);

create table readers
(
	rID varchar(8) primary key,
	rName varchar(10) not null,
	rSex varchar(2) not null,
	rDept varchar(10),
	rGrade int
);

create table borrow
(
	borrowID integer primary key autoincrement,
	rID varchar(8) not null,
	bID varchar(30) not null,
	borrowDate varchar(10) not null,
	returnDate varchar(10),
	foreign key(rID) references readers(rID),
	foreign key(bID) references books(bID)
);
