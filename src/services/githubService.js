const RAW_GITHUB_CONTENT_URL = `https://raw.githubusercontent.com`;

export const getReadmeContent = async(packagePath) => {
    const mainReadmeResponse = await fetch(`${RAW_GITHUB_CONTENT_URL}/${packagePath}/main/README.md`);
    if(mainReadmeResponse.ok) {
        return mainReadmeResponse.text();
    } 
    
    const masterReadmeResponse = await fetch(`${RAW_GITHUB_CONTENT_URL}/${packagePath}/master/README.md`);
    if(masterReadmeResponse.ok) {
        return masterReadmeResponse.text();
    }

    throw Error('Could not retrieve README.md file from repository, please validate it exists.')

}