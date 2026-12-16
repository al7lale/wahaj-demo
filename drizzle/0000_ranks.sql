CREATE TABLE rankings (
 season TEXT NOT NULL, pin TEXT NOT NULL, nickname TEXT NOT NULL, country TEXT NOT NULL,
 wave INTEGER NOT NULL, kills INTEGER NOT NULL, saves INTEGER NOT NULL, mode TEXT NOT NULL,
 PRIMARY KEY(season,mode,pin)
);
