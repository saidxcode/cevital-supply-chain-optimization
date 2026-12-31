(name as text) as table =>
let
    Raw = Csv.Document(File.Contents(Folder & name & ".csv"),[Delimiter=",", Encoding=65001, QuoteStyle=QuoteStyle.Csv]),
    Headers = Table.PromoteHeaders(Raw,[PromoteAllScalars=true]),
    Types = List.Transform(Table.ColumnNames(Headers), each {_, if _="month" then type date else if List.Contains({"product","model"},_) then type text else type number}),
    Result = Table.TransformColumnTypes(Headers,Types,"en-US")
in
    Result
