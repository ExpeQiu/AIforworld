import "../prisma/load-env";
import { importAllSites } from "../src/lib/import-content";

const overwrite = process.argv.includes("--overwrite");

importAllSites(overwrite)
  .then((results) => {
    console.log(JSON.stringify(results, null, 2));
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
